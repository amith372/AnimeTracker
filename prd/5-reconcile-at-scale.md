# PRD 5 — Reconcile at real scale

**Status:** **built out — all six steps landed** (step 0 on 2026-10-17, steps 1–5 on 2026-10-19).
Signed off 2026-10-18 with all five §7 questions answered as recommended, the lead one being **B**;
the data-model change (`series.reconcile_reviewed_at`) was **approved as specified**, which is
`CLAUDE.md`'s required sign-off, and its migration is pushed and verified against the live project.
`20261019010000_drop_replace_library.sql` (step 5) is the one push still owed.
**Nothing here is left to write — what it is open for is its five outstanding checks**, after
which the file is due for deletion (see §8 step 5 for why it is kept until then).
**Plan reference:** `build_plan.md` plan 7 step 5 — the P0 that is now closed.

---

## 1. Problem

`app/onboarding/reconcile.tsx` hands the user a flat, collapsed list of their entire MyAnimeList
history behind one instruction ("Tap a show to tick the seasons you've watched") and one Confirm
button. For the audience `PRODUCT.md` actually names — a years-old list on which only season 1 of
each finished show was ever marked — that is 250-plus expand-tick-collapse cycles in a single
sitting, with:

- **no search**, so finding one show means scrolling,
- **no filter or sort**, so the shows needing attention are mixed evenly among those that do not,
- **no bulk tick**, so a 5-season show is 5 taps plus 2 to expand and collapse,
- **no progress signal**, so there is no way to tell how much is left or what has been reviewed,
- **and no persistence.** `ScreenState` is a `useState` in the component
  (`{ kind: 'READY'; series: ReconcileSeries[] }`). Abandoning the screen — backgrounding the app,
  a reload, an accidental back — loses every tick, and the import gate in `app/(tabs)/index.tsx`
  re-fires, so the whole MAL fetch and the whole pass start over.

This is the highest-probability total task failure in the app. Everything else can be retried
cheaply; this cannot, and it sits between a new user and a working library.

**The compounding problem behind it.** Confirming runs `replaceAllSeries` (the `replace_library`
RPC), which **deletes the whole library and reinserts it**. That makes re-running reconcile the
only way to correct a mark later, and the correction costs every `WONT_WATCH` mark, every manual
status and every `liked` flag the user has set since — none of which MAL knows about and none of
which the import can reproduce. So the one escape hatch from a bad reconcile pass is itself
destructive, which is why users get exactly one shot at a 250-item task.

### Two cheap defects found in the same file

Independent of the redesign, and worth fixing whichever way §7 is answered:

- **`reconcile.tsx:358` renders the generic string `'TV Season'`** (or `'Movie'`) under every entry
  title, so a 5-season show reads as five identical rows. `numberEntriesByKind` in
  `src/domain/series.ts:78` is declared `<T extends { kind: EntryKind }>` — generic *precisely* so
  this screen can share it with Detail and Preview — and `ReconcileEntry` already satisfies that
  constraint. The fix is a call, not new logic.
- **`EntryRow` is a plain `View`** (`reconcile.tsx:352`), so only the 24px checkbox and the title
  string are tappable. The row — the obvious target, and the one a thumb aims at — is dead. Note
  that `SquareCheckbox` already carries `hitSlop={12}` to reach a 48dp target, so the intent to
  make this screen thumb-friendly is on record and only half-delivered.

## 2. Success criteria

1. A 250-show import can be reconciled across **more than one sitting**: closing the app and
   returning loses nothing and re-fetches nothing.
2. A user can **find a specific show** without scrolling, and can **see only the shows that
   plausibly need attention** rather than all of them.
3. Marking a fully-watched multi-season show as watched costs **one action, not one per season**.
4. The user can always tell **how many shows still need a look**, and that number can reach zero.
5. Correcting a mark months later **never destroys** a `WONT_WATCH` mark, a manual status or a
   `liked` flag.
6. Every expected figure in the new tests is derived from inputs on paper, per `CLAUDE.md`.

## 3. Proposed direction (the §7 decision, with a recommendation)

Two framings were considered.

**(A) Keep reconcile as an onboarding gate, make it survivable.** Persist the draft, add search, a
"needs attention" filter, a per-show bulk tick and a reviewed counter. Smaller, but it keeps the
gate, keeps the destructive full-replace as the only later correction, and needs a draft-storage
mechanism that exists for nothing else in the app.

**(B) Recommended — import saves immediately, and reconcile becomes a permanent, resumable queue
over the real library.** Onboarding writes what MAL actually says and lands the user on a working
Library. The corrections then happen against real rows, over time, as ordinary non-destructive
edits, surfaced as "48 shows still look unfinished".

**Why B, concretely:** criteria 1 and 5 both fall out of it for free rather than being built. There
is no draft to persist because the rows are already in Postgres, and there is no destructive
re-import to guard because a correction is just an edit. It is the smaller end state even though it
is the larger change.

**The queue already exists in the data model.** A show whose season 1 is marked and whose later
seasons are not is exactly a series that `deriveSeriesStatus` returns `WATCHED_PARTIAL` for. No new
derivation is needed to find the work — the set is already computable, and the Library's existing
count lens already filters on it.

**What B needs that does not exist** is a way for the queue to *drain*, because `WATCHED_PARTIAL`
is also a perfectly normal steady state (you genuinely are 3/5 through something). Without a
"reviewed" mark, every half-watched show would nag forever and the counter would never reach zero,
failing criterion 4. That is one boolean's worth of schema, and it is the **one data-model change
this PRD requests** — called out here because `CLAUDE.md` requires explicit sign-off for a
data-model change:

> `series.reconcile_reviewed_at timestamptz null` — set when the user confirms a show reads
> correctly, cleared by nothing. A show is in the queue when its status is `WATCHED_PARTIAL`
> **and** this is null. A nullable timestamp rather than a boolean, so "when did I last confirm
> this" stays answerable, matching `initial_import_completed_at`'s existing shape.

## 4. Scope

**In:**
- Import writes to Postgres on completion, without waiting for a reconcile pass.
- A review surface listing queued shows, with search, a per-show "watched everything" bulk action,
  per-entry ticks, a remaining counter, and a per-show "looks right" dismissal.
- `series.reconcile_reviewed_at` plus its migration; RLS unchanged (owner-only, as for every other
  column on `series`).
- The two §1 defects: `numberEntriesByKind` on entry rows, and a tappable row.
- Domain logic for the queue predicate and its ordering — pure, in `src/domain/`, unit-tested.
- Removing or hard-gating the destructive full-replace re-import (see §7 q4).

**Explicitly out:**
- **No change to `groupIntoSeries`** or to how relations build a series. Grouping is a different
  piece of work, and `ova`/`ona`/`special`/`music` stay dropped (see "What is still owed").
- **No change to status derivation.** `deriveSeriesStatus` and `statusLabel` are read, never
  edited. The queue is a *view* over their output.
- **No MAL writes.** §8's push is untouched; this feature never calls MAL at all beyond the
  existing import.
- **No new MAL endpoints and no change to import's fetch cost.** The `mal-import` closure expansion
  stays exactly as it is.
- No manga, no sharing changes, no recommendation changes.
- Not a redesign of the Library screen's own rows; the review surface is its own screen.

## 5. Constraints

- **`CLAUDE.md`'s layering holds:** the queue predicate and ordering are pure functions in
  `src/domain/`, not in a repository and not in an Edge Function. Edge Functions stay MAL proxies.
- Writes go through `AnimeRepository.ts` and stay optimistic with rollback, like every other write
  since the Phase 12 cutover.
- No offline support to preserve, and none to add.
- Guests (anonymous auth) use the identical path — the queue is scoped by `auth.uid()` like
  everything else, and nothing here is gated on MAL being linked except the import that feeds it.
- The screen must work in both registers: the phone list and the wide-web grid.
- `layout.onboardingColumn` (480) caps onboarding content. A review surface that lives in the app
  permanently is **not** onboarding, and should follow the Library's width rules instead.

## 6. Edge cases

| Case | Expected behaviour |
|---|---|
| Single-entry series | Never enters the queue — there is nothing to be partial about. |
| Standalone movie, unwatched, from a plan-to-watch list | `0/1 movies` is correct and not a reconcile question. Must not enter the queue. |
| `WONT_WATCH` entries | Count as resolved, exactly as today. 3 watched + 2 skipped is `WATCHED`, not queued. |
| A genuinely half-watched show | Enters the queue once, is dismissed, and never returns — the case `reconcile_reviewed_at` exists for. |
| Monthly sync adds a new season to a dismissed show | Status flips to `WATCHED_PARTIAL` again. **Open:** does it re-enter the queue? Recommended no — `new_season_available` already surfaces it, and re-queueing would conflate "you may have mismarked this" with "there is new material". |
| Additive mode (`runAdditiveSync`) | Newly-inserted shows follow the same rule as imported ones. |
| Abandoning mid-review | Nothing to lose, by construction. |
| A 250-show queue | Already virtualized via `FlatList`; search filters the data, not the rendered rows. |
| Empty queue | Says so plainly and offers no action, consistent with `LibraryEmptyState`'s split between a dead end and a filtered-empty list. |
| Import fails partway | Unchanged from today: the import either produces a result or errors with a retry. |

## 7. Open questions — answered 2026-10-18

All five went with the recommendation. They are settled; a later session changes one of these by
raising it, not by quietly building something else.

1. **(Lead) B — the persisted permanent queue.** Import saves what MAL says immediately and lands
   the user on a working Library; corrections happen against real rows over time, surfaced as
   "48 shows still look unfinished". §3 has the reasoning: criteria 1 and 5 fall out for free rather
   than being built, there is no draft to persist and no destructive re-import to guard. The larger
   change, the smaller end state. **Everything in §4, §6 and §8 assumes this.**
2. **`series.reconcile_reviewed_at timestamptz null` — approved as specified**, name and shape
   both. A nullable timestamp rather than a boolean so "when did I last confirm this" stays
   answerable, matching `initial_import_completed_at`. RLS unchanged (owner-only), and the migration
   grants `service_role` alongside `authenticated` — the gap that silently broke `mal-monthly-sync`
   from Phase 11 until 2026-10-15 (`20261015020000_service_role_library_grants.sql`), which is the
   reason this is written down rather than assumed.
3. **Onboarding lands on the Library, with a banner.** No first-run reconcile screen at all: the
   whole point of B is that the pass stops being a gate, and a skippable gate is still a wall. The
   banner is the one entry point, first run and every run after.
4. **The destructive full-replace re-import is removed outright.** `replaceAllSeries` /
   `replace_library` stops being reachable from the app, leaving additive sync as the only way to
   pull new shows from MAL. That is what makes criterion 5 true by construction rather than by
   warning — after this, nothing in the app can wipe a library except Account → delete everything.
5. **A monthly-sync-added season does not re-queue a dismissed show.** `new_season_available`
   already surfaces it with its own badge, and re-queueing would conflate "you may have mismarked
   this" with "there is new material" — two different messages wanting two different responses. The
   counter cannot rise on its own.

## 8. Implementation plan

Each step ends with a check the user runs, and each is independently shippable. Numbering restarts
per this PRD; `build_plan.md` carries the dates.

**Step 0 — the two cheap defects.** `numberEntriesByKind` on entry rows so they read "Season 1",
"Season 2"; make the row itself the touch target. No schema, no flow change; lands whatever §7
decides. *Check:* open reconcile, confirm entries are numbered and that tapping anywhere on a row
toggles it.

**Step 1 — the queue predicate, pure.** A function in `src/domain/` taking the library and
returning the queued series in review order, plus the remaining count. Ordering proposal: most
entries first, since a 5-season show is where a mismark costs most. Unit tests cover every §6 row.
*Check:* `npx jest`.

**Step 2 — the column.** Migration adding `series.reconcile_reviewed_at`, with `service_role`
granted like every other column on the table (the gap that bit the monthly sync — see
`20261015020000_service_role_library_grants.sql`), mapped in `seriesMapping.ts`. *Check:*
`npx supabase migration list` shows it applied with no drift; the Library still loads.

**Step 3 — import stops gating · done 2026-10-19.** `app/onboarding/import.tsx` is the first-run
import: progress bar, saves MAL's own marks itself, `router.replace('/')`. The write is
`addImportedSeries` rather than `replaceAllSeries` — with no confirmation step left there is
nowhere to warn an account that already has shows in it, so insert-only is what makes criterion 5
true here too, and it leaves `replaceAllSeries` uncalled for step 5 to delete. The old
`onboarding/reconcile.tsx` kept only its additive half and is now `onboarding/new-shows.tsx`
(the "Check for new shows" sync, checklist intact — a handful of new shows is not a whole history),
minus the replace-confirm dialog it no longer needs. `src/components/ReconcileBanner.tsx` renders
the count on both of the Library's registers, reading `reconcileQueue().remainingCount` so it
cannot disagree with step 4's rows; until step 4 exists it sets the Library's own Watched X/Y
filter, which answers "which ones?" with a screen that already works. *Check:* a fresh MAL-linked
account imports and lands on a populated Library without a reconcile pass; closing and reopening
the app does not re-import.

**Step 4 — the review surface · done 2026-10-19.** `app/reconcile.tsx`, pushed from the Library's
banner (which until now set the Watched X/Y filter instead): the queued list with search, a
per-show "Watched everything", per-entry ticks, the remaining counter and a per-show "Looks right"
dismissal. One register, capped at the new `layout.reviewColumn` (720) — §5 rules out the
onboarding column, and the screen is shaped like `onboarding/new-shows`, so wide web is the same
list in a wider gutter rather than a second layout.

Four decisions worth carrying:

- **The bulk write is `markAllEntriesWatched(seriesId)`, one statement**, not a loop of
  `setEntryWatchState` — `build_plan.md` plan 14 asked for exactly that, once, because the same
  action is wanted on three more screens. *What* it marks is `entriesToMarkWatched`
  (`src/domain/series.ts`, 6 new tests): seasons and movies both, `WONT_WATCH` never.
- **A settled show does not vanish.** It moves to a "Settled just now" group at the bottom with its
  checkboxes still live, so a mis-tap is undone by unticking rather than by a snackbar that has
  already gone — which is also why no action here has a confirmation dialog (a 48-show pass would
  be 48 of them).
- **Two kinds of entry are shown but not tickable**: a `WONT_WATCH` one (a plain tick would be
  lossy in one direction — tapping back lands on `UNWATCHED`, not on the skip) and an arc-tracked
  one (its state is derived from its arcs, so a direct write is overwritten by the next arc tick —
  Detail drops the box on those rows for the same reason). `markAllEntriesWatched` handles the arc
  case properly, filling the arc set via the new `fullyWatchedArcKeys`.
- **The counter counts the queue, not the screen**, so a search narrows the list without moving the
  number, and the number falls as shows are settled even though the list only grows.

*Check:* reconcile a multi-season show in one action, dismiss another, close the app, reopen, and
confirm the counter and the queue survived exactly.

**Step 5 — retire the destructive re-import · done 2026-10-19.** `replaceAllSeries` is deleted
from `AnimeRepository.ts` and `replace_library` dropped by
`20261019010000_drop_replace_library.sql`, exactly as §7 q4 settled. Nothing had called either
since step 3 made the import additive; the point of dropping the RPC rather than leaving it unused
is that it was `security invoker` with `grant execute ... to authenticated`, so any client holding
a session could wipe its own library in one call.

**The one thing worth carrying:** what keeps q4 true from here is
`__tests__/noLibraryWipe.test.ts`, not the two comments that used to say "don't". It walks every
`.ts`/`.tsx` under `src/` and `app/` and fails on either name reappearing, or on any `.delete()`
against `series`/`series_entries` filtered by anything but a single `id` — a `user_id` wipe is the
same regression wearing a different name. It caught a real one on first run: this step's own new
comment on `deleteSeries` named the dropped RPC. `deleteSeries` is now the only library delete the
client can make at all, and the `delete-account` Edge Function the only wipe anywhere.

*Check:* confirm no path in the app deletes the library, and that a `WONT_WATCH` mark, a manual
status and a `liked` flag all survive a full additive sync.

**This PRD is finished, and deliberately not deleted yet.** `CLAUDE.md` says a PRD goes when its
last step lands, but five of its checks are outstanding and 14 source comments cite it by path.
Decided 2026-10-19 with the user: it is due for deletion once those checks clear, the same
treatment `prd/6-draw-the-rollup.md` already has.

## 9. What this does not solve

- The import's own cost (one `/anime/{id}` per entry plus the relation closure) is unchanged. It is
  cached per `CLAUDE.md`'s rules, and is a separate piece of work if it ever matters.
- `groupIntoSeries` dropping `ova`/`ona`/`special`/`music` still means some MAL entries never
  reach reconcile at all. Out of scope, recorded in "What is still owed".
- Region latency (plan 3) affects this screen like every other. B reduces how much of it the user
  waits through in one sitting, but does not change the per-request cost.
