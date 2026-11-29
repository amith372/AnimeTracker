# prd/63 — The version a comment protects

Round forty-four, 2026-11-29. **Plan 77. Check `BN`.**

**The second PRD of the sitting**, written after `prd/62` at the user's instruction ("continue to
another prd or planning phase") — the standing one-per-sitting rule relaxed by the user for this
sitting only, **not amended**, exactly as rounds forty and forty-two did it.

**An inherited candidate**, put up against Phase 13's unmemoized list rows, the three untested
domain-logic ports in `mal-monthly-sync`, and one the round brought (the session-expired message a
guest cannot act on), and chosen by the user.

> ## ⚠️ The entry is wrong about the one thing that decides this plan's shape
>
> It says the stored shape **has not drifted** since `v1` was set, "verified by diffing
> `src/domain/series.ts`, `types.ts` and `seriesMapping.ts` across `fc4237f..HEAD`, where the only
> change is comment text re-pointing plan 14's deleted PRD" — and concludes "**so this is a missing
> guard, not a live bug**".
>
> **It drifted. Eighteen days after `v1` was set, and the version was never bumped.** The diff
> across exactly that range returns **two** commits, not one, and the second is a field rename *and*
> retype:
>
> ```
> fc4237f  2026-11-07  A cold start paints the library it already had   <- v1 set here
> 8ba8fe9              Delete plan 14's PRD, and re-point what cited it  <- the comment-only one
> 7db10ea  2026-11-25  Plan 40 step 3: DropReason[] through the client   <- MISSED
> ```
>
> ```diff
> -  dropReason: DropReason | null;
> +  dropReasons: DropReason[];
> ```
>
> `prd/61` re-verified this entry on 2026-11-29 and reported "`PERSISTED_CACHE_VERSION` is still
> `v1` and its test still asserts only a non-empty string" — **both true, and neither is the claim
> that was wrong.** It checked the constant and the test; the entry's assertion was about the
> *shape*. **So the guard this plan exists to add would have caught a real miss within three weeks
> of the constant being introduced** — which is a materially stronger case for building it than the
> entry makes.

---

## The carried entry, in full, as `build_plan.md` held it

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
>   [the entry continues into the design question this PRD answers]

---

## What was verified in the sitting

Eight findings. **Four change the plan** (1, 4, 6 and 8), and finding 5 reframes what the guard is
for.

### Finding 1 — the shape drifted, and it is the worst case for this hazard

Above. `dropReason: DropReason | null` became `dropReasons: DropReason[]` — **a rename and a
retype in one commit.** A rename is worse than a retype alone, because an old blob does not hold a
wrongly-typed `dropReasons`; it holds **no `dropReasons` key at all**, so the field reads
`undefined`. That is, word for word, the hazard the constant's own doc comment describes: "an old
entry is still valid JSON, so nothing refetches it and a renamed or removed field silently reads
`undefined`."

### Finding 2 — the harm is a crash, not silent wrongness, and only one of four readers guards

`undefined` does not flow quietly here. Three of the four consumers call a method on it:

| Site | What it does with `dropReasons` | On `undefined` |
|---|---|---|
| `dropReason.ts`:93 `canonicalDropReasons` | `reasons.includes(reason)` | **TypeError** |
| `dropReason.ts`:131 `toggleDropReason` | `current.includes(reason)` | **TypeError** |
| `DropSheet.tsx`:113 → `DropReasonChips` | passes it as `selected` | **TypeError** downstream |
| `seriesMapping.ts`:193 | `item.dropReasons ?? []` | **guarded** — the only one |

`tasteProfile.ts`:346's `stampReasons` goes through `canonicalDropReasons`, and `tasteFingerprint`
walks **the whole library**, so one dropped series is enough to throw on the recommendations path
rather than only on that series' own sheet. `ErrorBoundary` catches it, so it presents as "This
screen stopped working. Nothing on your list was changed." — a caught crash, not a white screen.

### Finding 3 — `seriesMapping.ts`:193's guard is load-bearing in a way nobody wrote down

`item.dropReasons ?? []` is what keeps a **write** from carrying `undefined` into
`dropReasonsColumn`. It reads like defensive tidiness; under finding 1 it is the one reason a stale
blob does not also corrupt Postgres on the next optimistic write. Worth a comment either way, and
worth not "simplifying" away.

### Finding 4 — the window was about 24 hours wide, and it has closed by itself

**This is the finding that keeps the plan honest, and it cuts against building it in a hurry.**

`PERSISTED_MAX_AGE_MS` is 24 hours, and TanStack applies it to **the whole blob's write timestamp** —
past it the entire restore is skipped. So a blob written before 2026-11-25 **cannot reach today's
code**: it was discarded the day after it was written, by a bound that was already there.

So the honest statement is neither the entry's nor its opposite:

- It was **not** "a missing guard, not a live bug" — the shape drifted and nothing caught it.
- It is **not** a live bug *now* — the exposure expired on its own, about a day after the deploy.
- It **was** live for roughly one day, for any user who had a persisted blob from before the change
  and relaunched on a build from after it.

### Finding 5 — so the 24-hour bound is the real limit on every missed bump, and that reframes the guard

`CLAUDE.md` describes the version segment as the thing standing between a shape change and "last
night's rows through the new code" — and "last night's" is precisely the point. **The bound already
caps every missed bump at one day.** The version segment's job is therefore narrower than the
Conventions imply: it closes a one-day window per deploy, not an indefinite one.

**That is an argument for a cheap guard, not an expensive one**, and it is the strongest reason to
ask q1 before designing anything.

### Finding 6 — two queries are persisted, and the constant's comment names only one

`shouldPersistQueryKey` admits **two** shapes: `['library', userId]` **and**
`['library', userId, 'meta']`. The constant's doc comment says "the stored shape is `Series[]` as
`seriesMapping.ts` builds it" — which omits the second. The meta shape is
`{ initialImportCompletedAt, privacyConsentedAt }` (`AnimeRepository.ts`:507-512) and **can drift
independently**: `reconcile_reviewed_at`'s migration already names it as the shape it matched.

**So whatever this plan pins, it pins two shapes, and the comment is wrong by omission today.**

### Finding 7 — the full shape, enumerated, because the plan has to pin something exact

`Series` — **14 fields**: `id`, `title`, `coverUrl`, `genres`, `rootMalId`, `type`, `manualStatus`,
`status`, `entries`, `newSeasonAvailable`, `newSeasonAiredAtEpochMillis`, `liked`, `dropReasons`,
`reconcileReviewedAtEpochMillis`.

`SeriesEntry` — **9 fields**: `id`, `malId`, `kind`, `orderIndex`, `title`, `episodeCount`,
`watchState`, `airingStatus`, `watchedArcKeys`.

Meta — **2 fields**: `initialImportCompletedAt`, `privacyConsentedAt`.

### Finding 8 — not every change to those 25 fields needs a bump, and a test that thinks so is worse than none

Two classes must **not** fire, or the bump becomes a reflex and stops meaning anything:

- **`status` is derived, not stored.** `deriveSeriesStatus` computes it; Postgres has no such
  column. Changing the derivation changes the blob's **values**, not its **shape** — and
  revalidation fixes a stale value on the same launch. **No bump.** This is the shape-vs-value line.
- **An added *optional* field needs no bump.** `undefined` is a legal value for it, which is what
  optional means, so an old blob is still correct under the new shape.

What **does** need one: a field **removed**, **renamed**, or **retyped such that the old value
misreads** — which is exactly the one change that happened.

> **The lesson this finding is an instance of:** a guard that fires on every edit trains the
> response it is supposed to make deliberate. `detailFields.test.ts` is the precedent worth
> copying *because* it asserts a specific list, not because it asserts something.

---

## Four options for the pin

| | What it is | What it catches | What it costs |
|---|---|---|---|
| **A** | **Golden fixture + hash.** A representative `Series[]` and meta value in the test, serialized and hashed; the test asserts the `(hash, version)` pair, recorded together. | Everything — rename, removal, retype, and a value-only change too. | Fires on finding 8's two harmless classes as well, so the recorded pair is updated often and the decision it is meant to force becomes a chore. Also opaque: a failure says "the hash moved", not which field. |
| **B** | **Assert the field names**, the way `detailFields.test.ts` asserts MAL's. One list per persisted shape, derived from finding 7. | Rename and removal — the change that actually happened. | Misses a pure retype (same name, different type). Cheap, readable, and a failure names the field. |
| **C** | **Type-level exhaustiveness.** A `Record<keyof Series, true>` literal (and one per other shape) in the test, so adding or removing a key breaks `tsc`. | Rename and removal, **at compile time**, and it cannot rot. | Fires on additions too, including finding 8's harmless optional ones — though it fires as a *typecheck failure with the field named*, which is a decision prompt rather than a silent pass. Misses a pure retype. |
| **D** | **C for the keys, plus B's list for the types most likely to change.** | Rename, removal, and the retype class, with each failure naming its field. | Two mechanisms instead of one, and it has to say which types are "likely to change" — a judgement that will age. |

**Recommended: C, with B's list for the one retype that has precedent.** C is free, runs on every
`npx tsc --noEmit`, names the field it is unhappy about, and cannot drift out of sync with the type
the way a hand-maintained list can. **A is not recommended** despite catching the most: finding 8
says a guard that fires on harmless changes is the failure mode, and A fires on all of them with the
least informative message.

---

## Success criteria

1. **Removing or renaming any of the 25 fields in finding 7 fails something** — a test or the
   typecheck — and the failure **names the field**.
2. **Retyping `dropReasons` back to a single `DropReason | null` fails something.** This is the
   change that actually happened; a guard that would not have caught it is not worth having.
3. **Neither of finding 8's two classes fails**: changing `deriveSeriesStatus`, and adding a new
   *optional* field, both leave everything green. (C makes the second a typecheck prompt rather than
   a pass — **that is acceptable and must be stated**, not quietly treated as criterion 3 met.)
4. **The constant's doc comment names both persisted shapes**, not just `Series[]` — finding 6.
5. **The version is honest about finding 1**: either bumped, or left at `v1` with the drift recorded
   where a reader will find it. q2 decides which; silence is not an option.
6. **Zero behaviour change** beyond whatever q2's answer to the version implies. No new dependency,
   no migration, no Edge Function change, no screen touched.
7. **Mutation-checked**: each guard fails on its own mutation and no other, the standing bar.

---

## Scope

**In**

- The guard, in `__tests__/persistedQueries.test.ts` (extending it rather than adding a second file
  over the same subject — `prd/33`'s precedent for plan 47 step 4).
- `src/domain/persistedQueries.ts`'s doc comment on `PERSISTED_CACHE_VERSION` — finding 6, and
  finding 4's note that the 24-hour bound caps the exposure.
- The version value itself, per q2.
- A comment at `seriesMapping.ts`:193 saying why the `?? []` is there — finding 3.

**Out, explicitly**

- **`PERSISTED_MAX_AGE_MS`.** It is pinned at 86,400,000 already and finding 4 is a reason to keep
  it, not to change it.
- **The allowlist.** `shouldPersistQueryKey` is well tested; this plan adds nothing to it.
- **`api_cache`'s own version segments.** Already pinned by `detailFields.test.ts`, which is the
  precedent being copied, not the subject.
- **Fixing the `dropReasons` crash path.** Finding 2 describes a window that closed (finding 4);
  guarding the three readers is a separate decision and would be its own entry if q3 declines it.
- **Any change to `deriveSeriesStatus` or the `Series` type.** The plan pins the shape; it does not
  reshape it.

---

## Edge cases

1. **A build straddling the deploy.** Two devices on two bundles, one writing a blob the other
   restores. Already covered by the per-blob `buster` and `maxAge`; the guard does not change it.
2. **An optional field added, then later made required.** The *second* change needs a bump and the
   first does not — and under C both look identical at the key level. Worth a sentence in the
   comment.
3. **A field whose type widens compatibly** (`string` → `string | null`). An old blob is still
   valid, so no bump — and a guard that fires here is criterion 3's failure in a new costume.
4. **`watchedArcKeys: string[] | null`** is the one field already carrying "null for every other
   entry". A guard must not read its null as absence.
5. **The meta query's two fields are both nullable timestamps**, so an old blob missing one reads
   `undefined` where the code expects `null`. `AnimeRepository.ts`:512 already coalesces (`?? null`)
   — the same guard finding 3 notes, in the other shape. Worth pinning for the same reason.
6. **Bumping the version (q2 = yes) costs every user one slower cold start, once.** The first launch
   after it paints nothing from disk and waits on the network. That is the whole cost, and it is
   also what check `BN` looks at.
7. **A test that reads the type as source text** rather than as types would fire on a comment edit —
   the failure mode `prd/36` names. C avoids it by construction; B must assert names, never lines.

---

## Constraints

- **No SQL** (standing). This plan needs none.
- **No TalkBack** (standing).
- **The emulator, a device and Metro need the user's consent** before anything starts — and check
  `BN` needs the app running, so **ask** rather than assume.
- **Every expected figure derived on paper.** The field counts in finding 7 are 14, 9 and 2; count
  them from the type, not from what a test printed.
- **`__tests__/` is the regression net for `src/domain/`** (`CLAUDE.md`) — this belongs there and
  nowhere else.
- **A check whose subject is a document is not written** (standing, 2026-11-27). Criterion 4 is a
  comment fix; it gets no check clause, and criterion 1's enforcement is a test.

---

## Open questions

**q1 is asked alone.** The ordering lesson has paid in five plans out of five now, and here it is
total: every other question's answer depends on what the guard is *for*, and finding 5 is new
information that bears directly on it.

**q1. Is the guard's job to force a decision, or to detect an incompatibility?**

- **(a) Force a decision.** Any change to the persisted shape fails something, and the person making
  it either bumps the version or records why not. Simplest, and option C or A. *(Recommended — given
  finding 1, the thing that failed was nobody being asked the question.)*
- **(b) Detect an incompatibility.** Only a removal, rename or breaking retype fails; harmless
  changes stay green. More precise, more work, and it has to encode what "breaking" means — which is
  finding 8's table, and that table is a judgement that will need maintaining.
- **(c) Both, in layers** — a cheap compile-time decision-forcer plus a named assertion for the one
  retype class with precedent. This is option D, and it is the honest reading of "recommended" above.

**Asked after q1 comes back:**

**q2. Bump `v1`, or leave it and record the drift?** Finding 4 says a bump today protects nobody —
the window closed. But leaving `v1` is the file asserting that nothing has changed since
2026-11-07, which finding 1 shows is false. **Recommendation: bump to `v2`**, because the cost is
one slower cold start per user, once, and the alternative is a constant that lies. The counter-case
is real: a bump with no beneficiary is ceremony, and the comment could carry the correction instead.

**q3. Does this plan guard the three unguarded `dropReasons` readers** (finding 2), or leave them?
Default **leave** — the window closed, and `seriesMapping.ts`:193 already shows the guard's shape if
it is ever wanted. Taking it in means three sites and a reason why a stale blob is reachable at all,
which finding 4 says it is not.

**q4. Which shapes are in scope** — `Series` and `SeriesEntry` only, or the meta shape too (finding
6)? Recommendation **both**, since finding 6 shows the comment is already wrong by omission and the
meta query is on the same allowlist.

**q5. Does `status` get pinned as a field even though it is derived?** It *is* in the blob, so a
rename of it would break an old restore exactly like any other field — but finding 8 says a change
to its *derivation* must not fire. Recommendation **pin the key, never the value**.

**q6. Is `__tests__/persistedQueries.test.ts` the home, or a new file?** Recommendation **extend it**
— one subject, one file, the precedent plan 47 step 4 set. A second file over the same constant is
how two tests end up disagreeing about what they pin.

**q7. `BN`'s shape.** Under q2 = bump, the check is a relaunch: the first cold start after the bump
paints from the network rather than from disk, and must not error. Confirm that is the check, or name
a better one. **It needs the app running, so it needs your go-ahead to start anything.**

---

## Implementation plan

Written for q1 = (c) and q2 = bump, the recommended pair. **q1 = (a) alone drops step 2; q1 = (b)
replaces step 1 with finding 8's table encoded as named assertions; q2 = leave drops step 4 and
moves its sentence into step 3.**

**Step 1 — the compile-time key pin.** One `Record<keyof Series, true>`, one for `SeriesEntry`, one
for the meta shape, in `__tests__/persistedQueries.test.ts`, each listing the fields from finding 7.
Adding or removing a key breaks `npx tsc --noEmit` **and names the key**. Derive the three counts
(14, 9, 2) from the types on paper first. **Gate: `npx tsc --noEmit` clean; then remove one key from
`Series` and confirm the typecheck fails naming it, and add a key and confirm the same.**

**Step 2 — the retype assertion**, for the one class step 1 cannot see. Assert that `dropReasons` is
an array in a constructed `Series` and that the single-value spelling does not typecheck — the
precise mutation finding 1 records. **Gate: `npx jest`, plus the mutation of reverting `dropReasons`
to `DropReason | null` and confirming this test and no other fails.**

**Step 3 — the two comments.** `PERSISTED_CACHE_VERSION`'s doc comment gains the second persisted
shape (finding 6), the 24-hour bound's capping effect (finding 4), and edge case 2's
optional-then-required note. `seriesMapping.ts`:193 gains one line saying what the `?? []` is for
(finding 3). **No check — criterion 4's subject is a document.**

**Step 4 — bump to `v2`**, if q2 says so, with the drift recorded in the commit rather than beside
the constant. **This is the only step with user-visible behaviour, and it owes check `BN`.**

**Step 5 — the pool.** Retire the entry, and **record that its central claim was wrong and how it
got that way**: the diff was run over the right range and the second commit was missed, and `prd/61`
re-verified the constant rather than the claim. That is the durable deliverable of this round, and it
belongs in "Standing lessons" rather than only in a retired entry — **re-verifying an entry means
re-testing its claim, not re-reading its subject.**

**Check `BN`** — written at step 4, run by the user:

1. With the app already installed and having been opened at least once today (so a blob exists),
   **relaunch it**. **Expected:** the Library paints, with a brief wait rather than instantly, and
   **no error** — the old blob was discarded by the bump and the library came from the network.
2. **Relaunch a second time.** **Expected:** now it paints immediately from disk again, which is the
   persisted cache working under the new version.
3. **Failure is** an error state on either launch, an empty Library that stays empty, or the second
   launch being as slow as the first (which would mean nothing is being persisted under `v2`).

*Clause 2 is the one that matters: clause 1 alone cannot distinguish "the bump worked" from "the
persister is broken".*
