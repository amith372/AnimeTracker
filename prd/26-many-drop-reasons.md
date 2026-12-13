# prd/26 — A dropped show takes more than one reason

> ## SIGNED OFF 2026-11-18 — all seven as recommended
>
> Part of the "sign off all" sitting. **Verified before the answers were taken:** `add_series` does
> enumerate its insert columns by name, so the migration's `create or replace add_series` is
> genuinely required (correction 2 holds).
>
> **q1** `jsonb` array in a new `drop_reasons` column on `series`, with the six-value `check`.
> **q2** `NULL` for none; `[]` forbidden by the constraint. **q3** backfill from `drop_reason`, stop
> writing it, drop it in a later migration once the deployed web build has moved. **q4** join with
> " and " inside the existing parentheses. **q5** no cap. **q6** yes, bump the fingerprint to `v3:`.
> **q7** yes — "Optional. Tap one again to remove it."
>
> **Two things the build must carry.** The `check` constraint **cannot be read back from this
> machine** (no Docker, so no `db dump`), so it is verified by a live insert that must fail, not by
> inspection — the same limit `prd/40` q7 records. And **applying the migration to the live project
> needs the user**; a session does not do it.
>
> **No collision with plan 42.** `prd/28` q5 was answered as "guard the write", which needs no
> migration and does not touch `add_series`, so the two plans are independent in either order.


**Raised by the user 2026-11-10**, mid-check-6, looking at the six chips: "Boring" and "Too long"
are not alternatives, and today picking the second **clears the first**. Written 2026-11-14.
**Unsigned.**

---

## Problem

`DropReasonChips` is a six-way radio wearing chips. Tapping a second chip replaces the first
(`onPress={() => onSelect(active ? null : reason)}`, one `DropReason | null` in and out), so a show
dropped because it was *both* repetitive *and* too long can only be recorded as one of those. The
information the user is trying to enter is destroyed by the control that asks for it.

**This is a cardinality change, not a chip change.** `src/domain/dropReason.ts` — the six codes and
their labels — is unaffected and stays exactly as it is. What changes is how many of them a series
may hold, which reaches from a Postgres column through to a sentence in a model prompt.

## What the code actually does — read, not recalled

| Thing | Today | Where |
|---|---|---|
| Storage | `drop_reason text` with `check (drop_reason in (...six...))`, nullable | `20261019020000_series_drop_reason.sql`:33-34 |
| The insert RPC | `add_series` **enumerates its insert columns by name** and reads `payload->>'drop_reason'` | same file, :65-85 |
| The update | a plain `.update({ drop_reason })` on `series`, inside one optimistic write | `AnimeRepository.ts`:385-393 |
| Row ↔ domain | `drop_reason` in `SERIES_COLUMNS`, mapped both ways, `?? null` on the way out | `seriesMapping.ts`:30, 52, 95, 183 |
| Domain model | `dropReason: DropReason \| null` | `series.ts`:39 |
| Add path | `applyAddChoice(..., dropReason)` writes it through as handed over | `addChoice.ts`:183-189 |
| Reconcile shape | `dropReason?: DropReason \| null` | `reconcileSeries.ts`:39 |
| The two surfaces | `DropSheet`:112 and `AddSeriesDialog`:218, both rendering `DropReasonChips` | — |
| The two screens | `app/series/[id].tsx`:360 (`onPickReason`) and `app/(tabs)/discover.tsx`:93-99 | — |
| Taste profile, prose | `droppedLine` pushes **one** `DROP_REASON_LABELS[reason]` into a note list | `tasteProfile.ts`:138, 221 |
| Taste profile, cache | the fingerprint stamps `:dropped:<reason>:<point>:` under a `v2:` prefix | `tasteProfile.ts`:290, 296 |
| The share payload | **does not carry it** — grepped across `supabase/functions/` and the three share modules, no hits | — |
| The test | reads `20261019020000_...sql` **by filename** and holds the constraint and `DROP_REASONS` together | `__tests__/dropReason.test.ts` |

Thirteen files mention it. Eleven change; `dropReason.ts` and the share path do not.

### Two things the "What is still owed" entry had wrong or missing

**1. A `jsonb` array does *not* lose the check constraint.** The owed entry's central claim was
that "a `jsonb` array (like `watched_arc_keys`) loses the `check` constraint that currently makes
an impossible code a 400 at write time", and that a side table was the price of keeping it. **That
is false**, and it was the whole argument for the side table — which would have cost a join on the
hottest query in the app.

Checked against the PostgreSQL documentation rather than recalled
(`datatype-json.html` §8.14.3, `ddl-constraints.html` §5.5.1, `functions-array.html` Table 9.56):

- jsonb containment is a plain operator on one row's own column and a literal. "**Order of array
  elements is not significant**" and "**duplicate array elements are effectively considered only
  once**", with the docs' own examples (`'[1,2,3]'::jsonb @> '[3,1]'::jsonb` and
  `@> '[1,2,2]'::jsonb`, both true). Nesting is *not* flattened — `'[1,2,[1,3]]' @> '[1,3]'` is
  false — so a nested array cannot sneak a bad value past it.
- The only documented restriction on a `CHECK` is that it may not "reference table data other than
  the new or updated row being checked", and must be immutable. A column against a literal is
  neither.
- The same operator exists for `text[]` (`anyarray <@ anyarray`, "Is the first array contained by
  the second?", with the example `ARRAY[2,2,7] <@ ARRAY[1,7,4,2,6]` → true), so the choice between
  `jsonb` and `text[]` is **not** a choice about whether the values stay constrained.

So the constraint survives as one expression. The docs document `@>` directly and leave `<@` as the
same test with the operands swapped, so the constraint below is written in the documented
direction, with the literal on the left.

**2. `add_series` has to be re-created, again.** The owed entry listed nine client-side consumers
and no SQL beyond the column. But `add_series` enumerates its insert columns by name, which is why
the 2026-10-19 migration already had to replace the whole function body to add `drop_reason` at
all. A migration that changes the column and leaves the function alone produces **a row that
inserts successfully and arrives with no reason on it** — and `__tests__/dropReason.test.ts`
already carries a clause for exactly that failure ("`add_series` losing the column... the one
failure in this step with no symptom at all"), which is evidence the hazard is real rather than
theoretical.

## Success criteria

1. A series can hold **any subset of the six codes**, including none, and each chip toggles
   independently: tapping a second chip does not clear the first, and re-tapping a selected chip
   removes only that one.
2. The set survives a round trip to Postgres and back — set three reasons, reload the app cold, see
   the same three selected — through **both** write paths: the Detail drop sheet and the Add
   dialog's Dropped path.
3. **An impossible code is still rejected by the database at write time**, not discovered at read
   time. A write containing a code outside the six fails; so does a non-array value and an empty
   array.
4. **Every existing single reason is readable as a one-element set** after the migration, with no
   row losing its reason and no row acquiring one.
5. The taste profile's prose names **all** of a show's reasons in one line, and the line still reads
   as a sentence rather than a list of codes.
6. The profile **fingerprint is order-insensitive**: selecting Boring then Too long must produce the
   same fingerprint as Too long then Boring, or a reordering the user cannot see costs them a model
   call.
7. `npx jest` and `npx tsc --noEmit` clean, with `__tests__/dropReason.test.ts` re-pointed at the
   new migration and still holding the TypeScript set and the SQL constraint together — including
   a clause that `add_series` inserts the new column.
8. The public share page and `/s/<slug>` are **byte-for-byte unaffected**, the payload never having
   carried a reason.
9. Status derivation is unaffected: a reason is still inert data that survives un-dropping
   (`20261019020000`'s own "no cross-column constraint" decision stands).

## Scope

**In:**
- One migration: the new column, its constraint, the backfill, and `create or replace add_series`.
- `DropReason[]` through all eleven client consumers.
- `DropReasonChips` becoming a multi-select (a set and a toggle).
- `droppedLine` and `tasteFingerprint` deciding what several reasons read and stamp as.
- Re-pointing `__tests__/dropReason.test.ts`, and extending it to the new shape.

**Explicitly out:**
- **The six codes and their labels.** `dropReason.ts` is the vocabulary and does not move. A seventh
  code is a different request.
- **Free text.** Still never (`prd/7` §4): the reason reaches a third-party model, and an enum is
  what keeps that payload bounded. This PRD widens the cardinality, not the alphabet.
- **The share payload.** It has never carried a reason and does not start.
- **Any ranker change.** `DROPPED_GENRE_WEIGHT` and the deterministic scorer never read these codes
  (`dropReason.ts`'s own header), and a set of them changes nothing there.
- **The drop *point*** (`dropPointBucket`) — already derived from the ticks, unrelated, untouched.
- **A "why" on anything but a drop.** No reasons on `WONT_WATCH`, no reasons on liked.

## Constraints

- **One deploy, not two** — `build_plan.md`'s 2026-10-19 lesson, and `20261019020000`'s own closing
  comment. The client change and the migration go out together, because between them every library
  read would ask Postgres for a column it does not have.
- **The constraint is written in the direction the docs document**: literal `@>` column, not column
  `<@` literal. Same test, but one of the two has worked examples on the page.
- **The stored value is canonical.** Sorted into `DROP_REASONS` order and de-duplicated *before* it
  is written, so criterion 6 is satisfied by the data rather than by every reader remembering to
  sort. Containment ignores order and duplicates, so the database will not catch a lapse here.
- **`DROP_REASONS` and the SQL constraint still have exactly one test holding them together**, and
  that test reads a migration by filename. Whichever file the constraint ends up in is the file it
  must read.
- Every expected test figure derived on paper.

## Edge cases

- **An empty selection.** The user taps a chip and taps it off again. This must be indistinguishable
  from never having answered, which means one of `null` and `[]` has to be chosen and the other
  forbidden — see Q2.
- **A row written by an older client**, i.e. a single reason in the old column, read by the new
  code. Covered by the backfill, but the old column lingering is the point of Q3.
- **A row written by the *new* client, read by the deployed web build**, which is a month behind.
  It reads `drop_reason` and would see whatever the migration leaves there. Q3 again.
- **All six selected.** Permitted and self-defeating; the interesting half is what the prose does
  with it (Q4), not whether the write succeeds.
- **A reason on an un-dropped show.** Already possible and already deliberate — a reason survives
  un-dropping as a historical verdict, and `tasteBucketOf` only reads one for a currently-dropped
  series, so it is inert rather than wrong. Several inert reasons are no different.
- **A nested or non-array jsonb value**, e.g. `'[["BORING"]]'` or `'{}'`. Containment rejects both,
  the first because nesting is not flattened and the second because an object is not contained in
  an array — but only if the constraint also pins the type, which is why Q1's expression has three
  conjuncts rather than one.
- **The optimistic update.** `setSeriesDropReason` updates the cache before the network call and
  rolls back on failure. With a set, a rejected write must roll back to the *previous set*, not to
  empty — the existing `optimisticLibraryUpdate` already does this by construction, but it is worth
  a check clause.
- **Two devices toggling different chips at once.** Last write wins on the whole array, as it does
  on every other column; Realtime invalidation then agrees them. No merge, deliberately — a
  per-element merge is a sync engine, and this app does not have one.

## Open questions

1. **What shape, and in which column?**
   *Recommended: a `jsonb` array in a new column `drop_reasons` on `series`, constrained as*
   ```sql
   check (
     drop_reasons is null
     or (jsonb_typeof(drop_reasons) = 'array'
         and jsonb_array_length(drop_reasons) > 0
         and '["BORING","REPETITIVE","STORY","CHARACTERS","TOO_LONG","LOST_INTEREST"]'::jsonb
             @> drop_reasons)
   )
   ```
   `jsonb` over `text[]` for the precedent (`watched_arc_keys` is a jsonb array of keys and
   supabase-js round-trips it without ceremony), and a **new column** rather than
   `alter column ... type` so the change is reversible and the old data is never in flight. The
   alternative shapes: `text[]`, which is arguably the more honest type for a set of codes and
   constrains identically — a real option, rejected only on precedent; and the **side table**, which
   the owed entry named and which this PRD is recommending against *because its justification turned
   out to be false* — it costs a join on the library query, the hottest query in the app, to buy a
   constraint the array keeps for free.

2. **Does "no reasons" store `NULL` or `[]`?**
   *Recommended: `NULL`, with `[]` forbidden by the constraint above.* It keeps "absent" spelled the
   same way it is spelled today, so `?? null` in `seriesMapping` and every `if (reason)` test keeps
   its meaning, and there is exactly one representation of nothing rather than two that must be
   compared carefully forever. The alternative — always an array, `[]` for none — reads tidier in
   TypeScript but gives the database two values meaning the same thing.

3. **What happens to the old `drop_reason` column?**
   *Recommended: backfill from it, then leave it in place and stop writing it, and drop it in a
   later migration once the deployed web build has moved.* This repo already tolerates exactly that
   (`deleted_at` is a leftover column nothing writes — `SPECS.md`'s Data model; its one reader,
   a share-page filter on an always-null column, is the same harmless residue). The two
   alternatives: **dual-write** for one release, so the month-old deployed build keeps showing a
   correct single reason — more code, and it has to pick *which* reason is the one, which is a
   product decision disguised as a compatibility shim; or **drop it in the same migration**, which
   is tidiest and makes the stale deployed build show no reason at all on a dropped show.

4. **What does the prose say for several reasons?**
   *Recommended: join them with " and " inside the existing parentheses, before the drop-point
   phrase* — `Bravo (Boring and Too long, dropped around halfway)`. The comma is already doing the
   work of separating the reason from the point, so comma-joining the reasons too
   (`Bravo (Boring, Too long, dropped around halfway)`) makes three annotations read as one list and
   loses which is which. With three or more, " and " between the last two and commas before that.
   The alternative is a second parenthetical or a restructured line, which is more change than this
   earns.

5. **Is there a cap on how many a show may carry?**
   *Recommended: no.* There are only six chips; picking all six is self-defeating rather than
   harmful, and a cap would need a number, a disabled state on the chips and a sentence explaining
   itself. The one argument for a cap is Q4's prose getting silly at five, which is a cost the user
   pays only by choosing to.

6. **Does the fingerprint bump to `v3:`, invalidating every stored profile once?**
   *Recommended: yes.* `tasteFingerprint`'s own comment anticipates precisely this: "The version
   prefix is there so a change to what counts as taste-bearing can invalidate every stored
   fingerprint on purpose, rather than silently comparing old digests against new rules." The stamp
   becomes the sorted set joined with `+`. The cost is one press of a button the user owns, and the
   card already has a sentence for a stale profile. The alternative — keeping `v2:` and making the
   single-reason stamp and the one-element-set stamp produce identical strings — is achievable and
   saves that one regeneration, but it means a reader has to know the two encodings coincide, which
   is a trap for the next change.

7. **Does the chips' hint line change?**
   *Recommended: yes, minimally* — "Optional. Tap one again to remove it." The current wording,
   "Tap the chosen one again to clear it", says there is exactly one. No "Clear all" control: with
   six independent toggles there is nothing a clear-all does that six taps do not, and the Add
   dialog's own reset already covers abandoning the whole choice.

## Steps

**Step 1 — sign-off.** The seven answers above, written into this file. **Check:** none; it is a
decision, not code.

**Step 2 — the migration, and nothing else.** The new column, the constraint from Q1, the backfill
from `drop_reason`, and `create or replace add_series` reading the new key. Plus
`__tests__/dropReason.test.ts` re-pointed at this file and extended: the constraint lists exactly
the six, `DROP_REASONS` still agrees with it, the column is added nullable and `if not exists`, and
`add_series` inserts it. **Nothing client-side in this step**, so the app is unchanged and still
reads the old column. **Check (the user's):** `npx jest` green, then — because the containment
operator is the one load-bearing thing a source-reading test cannot exercise — one line in the
Supabase SQL editor to see the constraint actually bite:
`insert into series (user_id, title, drop_reasons) values (auth.uid(), 'x', '["NONSENSE"]')` must
be **rejected**, and the same with `'["BORING","TOO_LONG"]'` must be **accepted**. **Fails if**
either goes the other way, or if any existing dropped show has lost its reason
(`select count(*) from series where drop_reason is not null and drop_reasons is null` must be 0).

**Step 3 — `DropReason[]` through the client, one deploy with step 2.** The model field, the
mapping, the two write paths, `applyAddChoice`, the reconcile shape, and `DropReasonChips` as a set
and a toggle, writing canonically sorted. **Check (the user's):** on a dropped show, open the drop
sheet and pick **Boring**, then **Too long** — both stay selected, which is the whole request. Tap
Boring again: it alone clears. Reload the page cold: both selections come back. Then add a show
from **Discover** as Dropped with two reasons chosen, and reopen it from the Library to see the same
two. **Fails if** a second tap clears the first, if a reload loses one, if the Add path saves none,
or if a rejected write leaves a chip selected that the database does not have.

**Step 4 — the taste profile's two readers.** `droppedLine` (Q4's wording) and `tasteFingerprint`
(Q6's `v3:` and the sorted stamp). **Check (the user's):** with a two-reason dropped show in the
library, open **For you** — the taste card reports the profile is stale and offers to regenerate
(expected once, from the `v3:` bump). Regenerate, and the generated profile's prose should reflect
a show dropped for two reasons rather than one. Then toggle the two reasons into the opposite
order: the card must **not** go stale again, which is criterion 6. **Fails if** the card goes stale
on a reorder, if it never goes stale at all after the bump, or if the prose names only one reason.

**Ordering.** 2 and 3 are **one deploy** and that is not negotiable — the column must exist before
a client reads it, and the client must stop reading the old one in the same release. They are two
steps so that the migration can be verified on its own, by the SQL above, before any screen depends
on it. 4 is last and separable: a wrong sentence in a prompt is a cosmetic bug, where a wrong column
is a broken library, so the risky half goes first and the cheap half rides behind it.
