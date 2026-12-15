# prd/58 — The refetch that takes the screen away

**SIGNED OFF AND BUILT 2026-12-15. Steps 1-3 are done, step 4 does not arise under q1 (a), and what
is left is check `AJ` — which is why this file is still here.** All seven questions as recommended:
q1 (a) keep the content and say nothing, q2 moot, q3 (a) an empty library counts as something to
paint, q4 (a) the poll stays out of scope, q5 (a) a pure module in `src/domain/`, q6 (a) an expired
session still takes the screen, q7 answered below.

⚠️ **Finding 3 is STALE and was re-measured before q4 was answered.** It describes an
*unconditional* 60-second invalidate; **plan 65 removed that timer**. What survives is
`UNHEALTHY_POLL_MS`, which runs only while the Realtime channel is **not subscribed** — and a
dropped network is what puts it down, so the trigger is narrower than this document says and fires
in precisely the state that matters. That makes q4 (a) stronger rather than weaker, and **no new
pool candidate was recorded** (q4 (a) asks for one) because plan 65 already did that work; the
correction is written into `src/domain/libraryReadFailure.ts`'s header instead.

⚠️ **q7 is answered by confirming the check is NOT runnable as written, which is what q7 asked
for.** "Sign out and back in with the network down" cannot reach the library query at all, because
signing in needs the network. Check `AJ`'s clause 5 is the web-only substitute: keep the session,
delete the `animetracker-query-cache` key from Local Storage, go offline, reload.

Round thirty-nine, 2026-11-25. **Inherited candidate**, left by round thirty-eight with its reading
partly paid for — the pool was non-empty, so this round did not have to sweep, but it brought one
new candidate of its own anyway so there was a real choice to offer. The user picked this one, the
widest of the four.

**The entry, as round thirty-eight left it** (found by plan 71's sign-off, where it is finding 8):

> A persisted library that painted correctly is discarded for a `LoadFailure` the moment a
> background refetch fails. `useLibrary` returns `error: query.error`
> (`src/repositories/AnimeRepository.ts`:73) with **no regard for whether `query.data` exists**, and
> every screen gated on it replaces real, freshly painted content with "Couldn't load your library."
> — `app/series/[id].tsx`:170, `app/(tabs)/index.tsx`:419, `app/(tabs)/recommend.tsx`:632,
> `app/reconcile.tsx`:220. That is arguably the opposite of what plan 19 step 3 built the persisted
> cache for. **Found by plan 71's sign-off, because it is what makes that plan's check impossible to
> run offline** — the Detail screen becomes a `LoadFailure` seconds into a cold offline start,
> before a title can be tapped.

**The entry is right about the defect and wrong about how it is reached.** That matters, because the
wrong mechanism produces the wrong check: an offline cold start is *not* what triggers this, and a
session that built against the entry's sentence would have written a check that passes while the bug
is live. The real trigger is a 60-second timer, which is worse. The other three candidates this
round put up, and their verification, are in `build_plan.md`'s pool.

---

## What was verified in the sitting

Seven findings. Three of them change the plan.

**Finding 1 — the mechanism is exactly as stated, at one line.**
`src/repositories/AnimeRepository.ts`:73 reads:

```ts
return { series: query.data ?? [], isLoading: query.isPending, error: query.error as Error | null };
```

`query.error` is taken raw. Nothing on that line, or anywhere above it, asks whether `query.data`
exists. Confirmed by reading the file.

**Finding 2 — the entry's cold-offline-start claim is FALSIFIED, and this is the correction to carry
forward.** `src/repositories/queryClient.ts`:15 sets `staleTime: Infinity`, deliberately and with a
comment explaining that freshness comes from Realtime invalidation rather than from a timer. A
query restored from disk carries its persisted `dataUpdatedAt`, so under an infinite `staleTime` it
is **not stale on mount** — and `refetchOnMount` only refetches a stale query. So a cold start with
no network paints the library off disk and issues **no fetch at all**, which means no error, which
means no `LoadFailure`. **The Detail screen does not become a `LoadFailure` seconds into a cold
offline start.** Plan 71's finding 8 should be read with this correction attached; whatever blocked
that plan's offline check, this was not the mechanism, and that is worth its own look before plan 71
is built.

**Finding 3 — the real trigger is unconditional and on a 60-second timer, so this is not an edge
case.** `src/repositories/realtime.ts`:89-93 runs

```ts
const interval = setInterval(() => { … void queryClient.invalidateQueries({ queryKey: libraryKeys.library(session.user.id) }); }, PERIODIC_MS);
```

with `PERIODIC_MS = 60_000` (`realtime.ts`:18) — a deliberate backstop for Realtime dropping events,
and it invalidates **whether or not anything changed and whether or not the device is online**.
`realtime.ts`:81-86 does the same on every `AppState` transition to `active`. An invalidated query
*is* stale, which is what re-opens the refetch path that `staleTime: Infinity` otherwise closes. So:
**a user with the app open on a dropped connection loses their painted library to "Couldn't load
your library." within about 60 seconds, and keeps losing it every 60 seconds until the network comes
back.** That is the failure to design against, not an offline launch.

**Finding 4 — the defect's precondition holds in TanStack Query's own reducer, and `data` survives.**
`node_modules/@tanstack/query-core/build/modern/query.js`:522-534 — the `"error"` action spreads
`...state` and sets `status: "error"`, touching neither `data` nor `dataUpdatedAt`. So after a failed
refetch the query simultaneously holds the good data and reports `status: "error"`. With
`retry: 1` (`queryClient.ts`:16) that takes two failed attempts, not one. Version in the tree:
`@tanstack/query-core` 5.107.1.

**Finding 5 — the distinction this plan needs is ALREADY COMPUTED by the library, which is why this
is small.** `node_modules/@tanstack/query-core/build/modern/queryObserver.js`:399-402:

```js
isLoadingError: isError && !hasData,
isRefetchError: isError && hasData,
```

So the result object already separates "the first load failed and there is nothing to show" from
"we have something to show and the refresh failed". **This plan is a precedence choice between two
flags the observer hands us, not new state and not a new cache concept.** That reframes the work
from a four-screen change to a one-function change plus four comments.

**Finding 6 — one place feeds all four screens, and that is the plan's chief hazard rather than its
convenience.** `useSeries` (`AnimeRepository.ts`:89-92) and `useCatchUp`
(`RecommendationRepository.ts`:93-104) both pass `useLibrary`'s `error` straight through untouched.
So a single edit in `useLibrary` reaches `app/(tabs)/index.tsx`:421, `app/series/[id].tsx`:170,
`app/(tabs)/recommend.tsx`:636 and `app/reconcile.tsx`:216 at once — including any screen that
*wants* the strict behaviour. Nothing in the repo lets one of the four opt out today.

**Finding 7 — all four gates are deliberately ordered before their empty state, each with a comment
saying why, and all four comments must stay true.** `index.tsx`:418-420 ("a failed read leaves
`seriesList` empty, so without this branch the screen renders 'Nothing here yet' to someone with a
full library — the single most alarming way to report a dropped connection"); `reconcile.tsx`:213-215
("would otherwise render as 'Nothing looks unfinished' — telling the user their pass is done when the
network merely dropped"); `recommend.tsx`:633-635 ("an empty derived list would otherwise render as
'you're all caught up!', which is a cheerful lie about the user's own data");
`AnimeRepository.ts`:85-87 on `useSeries` ("a failed library read made this return null, which the
screen rendered as 'Not found' — telling the user the show had been deleted"). **So the branch is not
wrong and must not be moved or deleted** — it is right in precisely the case it was written for, a
failed read with nothing to paint. What is wrong is that it also fires when there *is* something to
paint. A fix that relaxes the gate without preserving the empty-data case re-introduces four
separately-recorded bugs.

**Out of scope and verified so**: `app/s/[slug].tsx`:222 reads `sharedLibraryKey`, a different query
that is explicitly excluded from the persisted allowlist (`persistedQueries.ts`) and belongs to a
viewer with no account. It has no persisted copy to fall back on, so strict precedence is the only
correct behaviour there.

---

## Problem

The app replaces correct, on-screen data with an error message because of a failure that cost it
nothing. Four screens treat "the library could not be loaded" and "the library was loaded and the
refresh since then failed" as the same event, and the second is what actually happens in normal use,
on a 60-second timer, to anyone with a flaky connection.

This is close to the inverse of what plan 19 step 3 built the persisted cache for. `CLAUDE.md`'s Tech
stack says the point was that "a cold start paints the last known library and revalidates underneath
instead of blocking on a round trip" — and the revalidation, when it fails, currently takes the paint
away.

---

## Success criteria

1. With a library on screen and the network dropped, the library **stays** on screen across at least
   two 60-second invalidation cycles. No screen swaps correct content for "Couldn't load your
   library."
2. With **no** library to show — a genuinely failed first read, no persisted copy — all four screens
   still show `LoadFailure`, with retry, exactly as they do today. The four comments in finding 7
   remain true statements about the code.
3. `app/s/[slug].tsx` is unchanged in behaviour and in code.
4. The precedence rule is a pure function in `src/domain/`, unit-tested, with every expected value
   derived on paper from the inputs rather than read off what the implementation returned.
5. Whatever the user is told about a stale-but-painted library (q2) claims nothing about offline
   support, consistent with `CLAUDE.md`'s "a persisted read cache is not offline support" rule.
6. No migration, no Edge Function change, no deploy.

---

## Scope

**In**

- `src/repositories/AnimeRepository.ts` — `useLibrary`'s return, and `useSeries`' pass-through
  comment.
- `src/domain/` — one new pure module holding the precedence rule (name at sign-off).
- `src/repositories/RecommendationRepository.ts` — `useCatchUp`'s pass-through comment only.
- The four gate sites' comments: `app/(tabs)/index.tsx`, `app/series/[id].tsx`,
  `app/(tabs)/recommend.tsx`, `app/reconcile.tsx` — and their code, only if q1 or q2 requires it.
- `__tests__/` — the precedence test.
- Whatever q2 picks as the way to tell the user, if anything.

**Out**

- `app/s/[slug].tsx` and the shared-library read (finding 7's last paragraph).
- The write path. Optimistic writes and their rollback are untouched; this is about reads.
- `PERSISTED_MAX_AGE_MS`, `PERSISTED_CACHE_VERSION` and the allowlist. Nothing here changes what is
  persisted or for how long.
- Any form of offline support: no write served from disk, no queue, no conflict resolution. The rule
  in `CLAUDE.md` holds and this plan does not test it.
- `realtime.ts`'s 60-second invalidate — **unless q4 says otherwise**. It is the trigger, not the
  defect; a library that survives its own refresh failing is correct whether or not the refresh is
  attempted as often.

---

## Constraints

- **`CLAUDE.md`, Tech stack and the Rule**: a persisted read cache is not offline support, and "if a
  future change to this cache needs a local source of truth, a disk-served write or any conflict
  handling, it does not get built." A notice that implies the app works offline is on the wrong side
  of that line even if the code is not.
- **The 24-hour bound.** `PERSISTED_MAX_AGE_MS` already discards a blob older than a day rather than
  painting it, so the oldest thing this plan can decide to keep on screen is 24 hours old plus the
  session's own uptime. That bounds how wrong a kept library can be, and it is the existing answer —
  not something to re-derive.
- **Guardrail #6 is not reached.** Nothing here adds a category of MAL-obtained user data to
  Postgres, or moves any. It changes which of two existing in-memory flags a hook returns.
- **Four screens, one hook** (finding 6). Any per-screen difference needs a deliberate mechanism, and
  the default should be that all four behave the same.
- **No component-rendering test infrastructure exists and none is proposed** — `__tests__/` imports
  `@/components` zero times (round thirty-seven's clearance). A claim about what a screen renders is
  made by reading the source; a claim about precedence is made by testing the pure function.

---

## Edge cases

1. **Data exists but is empty.** A user with a genuinely empty library has `data: []`, which is
   `hasData: true` as far as the observer is concerned. A failed refetch then keeps an empty library
   on screen — which renders "Nothing here yet", the exact sentence finding 7's comments were written
   to prevent. **This is the sharpest case in the PRD and q3 is about it.**
2. **A session error.** `isSessionError` currently drives a secondary "Go to Account" action on two
   of the four gates. An expired session is a failure that retrying does not fix and that stale data
   actively hides — arguably the one failure that should still take the screen, since every write the
   user then attempts will fail too.
3. **Sign-out with a painted library.** `removeQueries` on `libraryKeys.root` drops the data, so
   `hasData` goes false and the strict path returns — no special handling needed, but it must be
   confirmed rather than assumed.
4. **The failure that never ends.** Keeping a library painted through a two-hour outage means two
   hours of a screen that looks live and is not. The 24-hour bound does not help here, because it
   applies to the restore, not to an in-memory query the app has been holding since launch.
5. **A write while the refetch is failing.** An optimistic update applies to the cached data, which is
   still being painted, and then the commit fails and rolls back. That is today's behaviour and is
   unchanged — but it means a kept-painted library can briefly show a mark that is about to vanish.
6. **`isLoading` during a failing refetch.** `query.isPending` is false once data exists, so no screen
   flips to a spinner. Nothing to do, recorded so a sign-off does not go looking.

---

## Open questions

**q1 is asked alone.** It decides whether this is a one-function plan or a four-screen one, and
every other question's cost depends on its answer — the dependency-first rule plan 46's sign-off
established.

**q1. When the library is on screen and its refresh fails, what does the screen do?**
- (a) **Keep the content, say nothing.** `useLibrary` reports an error only when there is no data —
  `isLoadingError`, not `error`. One line, four comments, one test. *(Recommended.)* It makes the
  app behave the way plan 19 step 3's own description says it should, and it is the only option that
  cannot introduce a new component.
- (b) Keep the content and surface the failure non-blockingly (q2 picks how).
- (c) Keep the content on three screens and keep the hard gate on `reconcile.tsx`, on the grounds
  that a reconcile pass acts on the library and should not run against stale data.
- (d) Leave it as it is, recorded as a decision: an error screen is the honest report of a failed
  read even when something could have been shown.

**q2. If the user is told (q1 = b), told how?** Only reachable if q1 says (b).
- (a) A one-line inline notice above the content, in the slot `discover.tsx` already has. *(Preferred
  of the four if q1 = b* — round twenty-nine's lesson was that this repo already reasoned its way
  out of adding a `Snackbar` to a screen with a notice slot, and adding one here would repeat the
  mistake that round caught.*)*
- (b) A `Snackbar`. Note that `recommend.tsx` has none at all, which is the gap round twenty-eight
  left behind and round twenty-nine took — check against plan 59 before choosing this.
- (c) Something in each screen's header.
- (d) Nothing, which collapses into q1 (a).

**q3. Edge case 1 — a failed refresh over an empty-but-real library.** Does "keep the content" extend
to keeping an empty one?
- (a) Yes, uniformly: `hasData` is `hasData`, and a user whose library is genuinely empty should see
  the empty state whether or not the last refresh failed. Simplest rule, and the one with no special
  case to forget. *(Recommended, but read finding 7 first — it is the option that puts "Nothing here
  yet" back on screen during a failure, which is the sentence four separate comments exist to
  prevent.)*
- (b) No: treat empty data as no data, so an empty library plus a failed refresh shows `LoadFailure`.
  Preserves all four comments literally, at the cost of a rule with an exception in it.
- (c) Keep the empty state but suppress its call-to-action text during a failure.

**q4. Is `realtime.ts`'s 60-second unconditional invalidate in scope?**
- (a) No — record it as a separate pool candidate. *(Recommended.)* It is the trigger, and this plan
  makes the trigger harmless; narrowing it is a different question (how often should a healthy app
  re-read a library that Realtime already watches?) with its own measurement.
- (b) Yes, narrow it in the same plan — skip the invalidate when the last fetch failed, or when
  offline.
- (c) Yes, and reconsider the interval itself.

**q5. Where does the precedence rule live, and what shape?**
- (a) A pure function in `src/domain/` taking the three observer flags and returning a small verdict,
  with `useLibrary` calling it. *(Recommended)* — the same reasoning `persistedQueries.ts`'s header
  gives for living in `src/domain/` rather than beside its consumer: it makes the decision
  unit-testable instead of readable-as-source.
- (b) Inline in `useLibrary`, tested through the repository.
- (c) A richer return shape from `useLibrary` (`{ series, isLoading, error, staleAfterFailure }`),
  which costs every call site a decision but makes q1 (b) and q1 (c) cheap later.

**q6. Does an expired session keep the hard gate (edge case 2)?**
- (a) Yes — `isSessionError` still takes the screen, because stale data hides a state in which every
  write will fail and the retry button cannot help. *(Recommended.)*
- (b) No, uniform treatment; the two "Go to Account" affordances move into whatever q2 picks.

**q7. The check (AJ) — is the trigger reachable by hand?** The intended check is: open the Library
with a library on screen, drop the network (airplane mode on the device, or the browser devtools
offline toggle on web), wait past two 60-second cycles, and confirm the library is still there; then
sign out and back in with the network still down to confirm the no-data case still shows
`LoadFailure`. **Confirm at sign-off that the second half is actually runnable** — a signed-out start
with no network may not reach a state where the library query runs at all, in which case criterion 2
needs a different observation. The user cannot run SQL and this repo has no dev or staging database,
so nothing in this check may depend on either.

---

## Steps (provisional until sign-off)

1. The pure precedence module in `src/domain/` plus its test — derived on paper, mutation-checked
   against at least the reversal of the rule and the empty-data case taken each way.
2. `useLibrary` calls it; `useSeries` and `useCatchUp` comments updated to say what they now pass
   through.
3. The four gate sites: comments corrected so none claims something false, code touched only where
   q1/q3/q6 require it.
4. Whatever q2 picks, if q1 = (b).
5. **Check AJ**, per q7.

Step count and order are not final — q1 can collapse this to three steps, and q4 (b) adds one.
