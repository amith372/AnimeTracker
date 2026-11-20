# prd/51 — The poll the design comment denies

**Round thirty-four, 2026-11-20. Plan 65.** An inherited candidate: round thirty-three found it
while writing `prd/50` and left it with its reading paid for. The round swept for a third candidate
of its own so there was a choice to offer and **found nothing new** — the best thing the sweep turned
up (`mal_oauth_sessions`/`mal_session_handoffs` never pruned) is already `prd/48`/plan 62. So the
choice offered was two: this, or round thirty-two's budget/isolation/cron cluster. The user picked
this one, on the ground that the other candidate's file is rebased twice before it could build.

**The entry, as `build_plan.md` held it:**

> **The 60-second library poll that `queryClient.ts` says does not exist.**
> `src/repositories/queryClient.ts`:6-8 states the design in writing — *"freshness comes from
> Supabase Realtime […] not from polling"* — and sets `staleTime: Infinity` on that basis. Meanwhile
> `realtime.ts`:18 sets `PERIODIC_MS = 60_000` and `:89-93` runs an **unconditional**
> `invalidateQueries` every minute for the life of the process, alongside `refetchOnWindowFocus:
> true` (`queryClient.ts`:17), an AppState foreground invalidation (`realtime.ts`:81-88) and the
> debounced Realtime events. **Four overlapping refresh triggers, one of which the design comment
> denies.** A tab left open makes ~1,440 full-library refetches a day — two selects each
> (`AnimeRepository.ts`:49-50) — mostly while nobody is looking, against the screen `prd/9` existed
> to make fast. **Verified in both files; what is NOT verified is the cost at this user's row
> count**, and a round taking it should expect that to be its q1.

**The defect is real and every line of the entry checks out. Two things the entry did not have, and
the first one is larger than the defect it describes: the invalidation is a prefix match, so it does
not hit one query — it hits five, and `staleTime: Infinity` is therefore dead for the entire
`['library', userId]` subtree, not merely bypassed once a minute.** The second is that the refetch
half is conditional in a way the entry's arithmetic assumes away. Both are below.

---

## What was verified in the sitting, and what it changed

### 1. The contradiction is exactly as described, and both halves are load-bearing

`src/repositories/queryClient.ts`:6-8, verbatim:

> `staleTime: Infinity` is deliberate, not an oversight: freshness comes from Supabase Realtime
> (src/repositories/realtime.ts) invalidating queries when the server actually changes, not from
> polling. A finite staleTime would just mean occasionally refetching data that hasn't changed.

`src/repositories/realtime.ts`:15-18, verbatim, in the same repository directory:

> Realtime is best-effort (it can drop events on reconnect/channel error/quota) — this periodic
> invalidation is the backstop, same role src/sync/pull.ts's 60s poll played. Don't rely on Realtime
> alone; Phase 10 never did either.

**Neither comment is wrong on its own terms, and that matters for the shape of this plan.** The first
is right that a finite `staleTime` would refetch unchanged data. The second is right that Realtime
drops events. What is wrong is the *mechanism chosen* for the second: an unconditional wall-clock
timer, which refetches unchanged data on exactly the schedule the first comment rejects. **So this is
not "delete the thing the comment denies" — the denied thing is discharging a real obligation.** The
question is whether a backstop can be built that fires when Realtime has actually failed rather than
every minute regardless, and that question is q3.

### 2. The invalidation is a prefix match, so it reaches five queries — and this is the real defect

`invalidateQueries({ queryKey: libraryKeys.library(userId) })` passes `['library', userId]` with no
`exact`. Read from the installed `@tanstack/query-core` **5.107.1**, `src/utils.ts`'s `matchQuery`:

```ts
if (queryKey) {
  if (exact) {
    if (query.queryHash !== hashQueryKeyByOptions(queryKey, query.options)) return false
  } else if (!partialMatchKey(query.queryKey, queryKey)) {
    return false
  }
}
```

`exact` is undefined, so it is `partialMatchKey` — a prefix match. And `queryClient.ts`'s own
registry (`:26-45`) deliberately nests **four more keys under that exact prefix**, each with its
reason written beside it:

| Key | Who mounts it | What a refetch costs |
|---|---|---|
| `['library', userId]` | Library screen, and transitively every consumer of `useLibrary` | **2 selects** (`AnimeRepository.ts`:44-51 — `series` + `series_entries`, both unpaginated) |
| `['library', userId, 'meta']` | Library screen (`app/(tabs)/index.tsx`:98,101 via `useHasCompletedInitialImport`/`usePrivacyConsent`) | 1 select |
| `['library', userId, 'taste']` | "For you" (`recommend.tsx`:138) | 1 select |
| `['library', userId, 'recommendations']` | "For you" (`recommend.tsx`:141) | 1 select |
| `['library', userId, 'share']` | `ShareListDialog.tsx`:55, only while the dialog is open | 1 select |

**So the periodic invalidation is not "the library every 60 seconds". It is up to five queries every
60 seconds** — five selects a minute with the Library and "For you" both mounted, which is 7,200 a
day rather than the entry's 2,880.

**And the consequence outlives the mount.** From `queryClient.ts`'s `invalidateQueries` in the same
installed version:

```ts
this.#queryCache.findAll(filters).forEach((query) => { query.invalidate() })
if (filters?.refetchType === 'none') return Promise.resolve()
return this.refetchQueries({ ...filters, type: filters?.refetchType ?? filters?.type ?? 'active' }, options)
```

Every matching query is marked invalid **whether or not it is mounted**; only the active ones are
refetched. So the share link, the taste profile and the stored "For you" list are marked stale once a
minute for the life of the process, and the next mount of any of them refetches instead of serving
cache. **`staleTime: Infinity` is the stated design for all five keys, and a 60-second timer defeats
it for all five.** Opening the share dialog can never be a cache hit; switching to "For you" can
never be one either.

**This reframes the plan.** The entry describes waste; what is actually there is a registry whose
nesting — chosen for a *good* reason, so that one `removeQueries` on sign-out drops everything
(`queryClient.ts`:22-25, and three more comments saying so) — is being used as a *refresh* scope by
code that only ever meant the library. The nesting is right. The match is wrong.

### 3. The entry's arithmetic is conditional, and the condition is usually met

`~1,440 full-library refetches a day` assumes the library query refetches on every tick. Per finding
2 it refetches only while it has a mounted observer. With Expo Router's tabs the Library screen stays
mounted behind the other tabs, so in practice the condition holds for an open app — but **the figure
is a consequence of the tab navigator's mounting behaviour, not of the timer**, and it goes to zero
for a process whose screens are all unmounted. The honest statement of the defect does not need the
figure at all: a timer that invalidates five keys a minute forever is wrong at any row count. The
figure is what decides how *urgent* it is, which is why the measurement is q1 and not a constraint.

### 4. The four triggers are not redundant, and three of them should survive

Checked each against what it covers that the others do not:

- **`refetchOnWindowFocus: true`** (`queryClient.ts`:16) — a web tab returning to the foreground.
- **`refetchOnReconnect: true`** (`queryClient.ts`:17) — a dropped connection coming back. This is
  the one that covers the single most likely cause of a missed Realtime event.
- **AppState `'active'`** (`realtime.ts`:82-87) — native foregrounding, which `refetchOnWindowFocus`
  does not reach. Its comment records that it re-reads the session deliberately rather than closing
  over it, which is correct and must not be undone.
- **The debounced Realtime handler** (`realtime.ts`:25-31, 2000 ms) — the actual change feed.
- **The 60-second interval** (`realtime.ts`:89-93) — covers only the case where Realtime silently
  dropped an event *while the app stayed in the foreground on a working connection*. That is a real
  case and it is the only one left uncovered, which is the whole of the interval's justification.

**So "delete it" is not free**, and any option that deletes it has to say plainly that the dropped-
event-while-foregrounded case goes uncovered until the user's next focus, reconnect or foreground.
That is the trade q3 puts up.

### 5. The cost is not only network — the persister writes the whole blob

`queryPersister.ts`:69-73 throttles disk writes at 1000 ms, and `persistedQueries.ts`:69-75 allows
`['library', userId]` and its `meta` onto disk. A refetch that returns changed data updates the
cache, which triggers a dehydrate-and-write of the whole library blob to AsyncStorage. **A tick that
changes nothing costs no write** — TanStack's structural sharing keeps the data identity stable when
the rows are deeply equal, so the common case is network-only. Worth recording because it was the
first thing checked and it is *not* an additional cost in the idle case; it becomes one only on a
tick that genuinely differs, which is the tick you wanted anyway.

### 6. What the timer does **not** do, checked so no option is designed around a fear

- **It does not regenerate recommendations.** `recommend.tsx`:229-239's auto-load effect is guarded
  by `hydrated`, set on its first run, so a mid-session invalidation cannot re-enter it. No Groq
  call, no MAL call, no `taste-candidates` invocation is on this path.
- **It does not touch MAL or `api_cache`.** All five queries are plain Postgres reads.
- **It does not re-run the import or onboarding.** The `meta` refetch returns the same row; the
  gate reads a value, not a transition.
- **It costs a guest nothing extra and an unlinked account nothing extra** — same five keys.

So the blast radius is exactly "Postgres selects and the staleness of four cached reads". That is
what makes this a small, safe plan rather than a careful one.

### 7. TanStack already has the mechanism, which is the shape to prefer over a hand-rolled timer

`refetchInterval` on the query itself, with `refetchIntervalInBackground` left at its default
`false`, polls **only that query**, **only while it has a mounted observer**, and **only while the
window is focused**. All three are properties the hand-rolled `setInterval` lacks, and the third is
the one that answers the entry's "mostly while nobody is looking". If q3 keeps a poll at all, this is
almost certainly how rather than a timer in `realtime.ts`. Named here so the options can be about
*policy* and not about plumbing.

### 8. The same over-broad match exists on three other call sites, and they are not equally wrong

`libraryKeys.library(userId)` is passed to `invalidateQueries` in four places:

- `realtime.ts`:91 — the periodic tick. **Nothing changed by assumption**, so invalidating four
  derived keys is pure waste. Unambiguously wrong.
- `realtime.ts`:29 — the debounced Realtime handler. A `series`/`series_entries` row really did
  change, so marking the derived reads stale is defensible.
- `AnimeRepository.ts`:101 (`refetchLibrary`) and `:451`/`:477` — after a real write or a retry.
  Same as above.
- `SyncRepository.ts`:33 — after a sync that may have inserted seasons. Same as above.

**So this plan narrows one call site, not all five**, and q2 asks whether the AppState one at
`realtime.ts`:85 joins it (it fires on a foreground, where nothing is known to have changed either).
Widening it to the write paths is explicitly out: each of those follows a real change, and the
taste/recommendation staleness logic is fingerprint-based, so a wrong answer there is a stale screen
rather than waste.

---

## Problem

A wall-clock `setInterval` in `realtime.ts` invalidates the `['library', userId]` **prefix** every 60
seconds for the life of the process. Because the registry nests four derived keys under that prefix,
each tick marks five queries stale and refetches every one of them that is mounted — up to five
Postgres selects a minute, forever, for an app sitting open and untouched. The derived keys that are
*not* mounted are still marked stale, so `staleTime: Infinity` — the documented design, stated in
`queryClient.ts`:6-8 and relied on by four separate comments in that file — cannot hold for any key
in the subtree. Meanwhile the timer's own stated purpose (a backstop for dropped Realtime events) is
served by a mechanism that cannot tell whether Realtime has dropped anything.

## Success criteria

1. **The periodic refresh touches the library query and nothing else.** The share link, taste
   profile, stored "For you" list and `meta` row are no longer marked stale by the passage of time.
2. **A query in the subtree that nobody has invalidated is a cache hit.** Opening the share dialog
   twice in a session issues one select, not two.
3. **`queryClient.ts`:6-8 and `realtime.ts`:15-18 agree with the code and with each other**, in
   whichever direction the sign-off chooses. No comment in either file describes a mechanism that is
   not there, and the dropped-event case is either covered or named as uncovered.
4. **The dropped-event-while-foregrounded case is addressed on the record**, not silently dropped: a
   mechanism that fires when Realtime is unhealthy, a cheaper poll, or an explicit accepted gap.
5. **No change to the write path.** Every write stays optimistic with rollback (`prd/9`'s
   Constraints), and no invalidation that follows a real change is narrowed by this plan.
6. **A Jest test pins the narrowing**, so a later hand cannot widen the periodic match back without
   the test failing.
7. **No new offline behaviour, no local source of truth, nothing served from disk instead of
   Postgres.** `prd/9`'s line, restated because this plan touches the same files.

## Scope

**In:**

- `src/repositories/realtime.ts` — the periodic invalidation at `:89-93`, `PERIODIC_MS` at `:18`,
  the backstop comment at `:15-18`, and the AppState invalidation at `:85` **if q2 says so**.
- `src/repositories/queryClient.ts` — the `staleTime` comment at `:6-8`, and `refetchInterval` on
  the library query **only if q3 chooses that option**. (The query is declared in
  `AnimeRepository.ts`:66-70, so an interval lands there, not here.)
- `src/repositories/AnimeRepository.ts`:66-70 — `refetchInterval`/`refetchIntervalInBackground` on
  the library query, if q3 chooses it.
- One Jest test under `__tests__/`, criterion 6.

**Out, explicitly:**

- **The four invalidations that follow a real change** — `realtime.ts`:29, `AnimeRepository.ts`:101,
  `:451`, `:477`, `SyncRepository.ts`:33. Finding 8 draws the line: each follows a write or a change
  event, where marking the derived reads stale is the defensible answer.
- **The key registry's nesting.** It is nested so that one `removeQueries` on sign-out drops every
  per-account key, and `queryClient.ts`:30-44 gives three separate reasons why a sibling root would
  be forgotten exactly once. **Flattening it to dodge the prefix match would trade a waste bug for
  the leak that comment is guarding against.** The nesting is right; the match is wrong.
- **The persisted cache, its allowlist, its 24-hour bound and its version segment.** Untouched. No
  reason to bump `PERSISTED_CACHE_VERSION` — the stored `Series` shape does not change.
- **Realtime's subscription shape** (channel name, filter, event). `realtime.ts`:5-7 records that it
  is copied verbatim from Phase 10's live-verified `resubscribeRealtime` and deliberately not
  "improved". Reading `.subscribe()`'s status callback (q3 option (d)) **adds** an argument and
  changes none of that shape; replacing the channel or its filters is out.
- **`refetchOnWindowFocus` and `refetchOnReconnect`.** Both earn their keep (finding 4) and neither
  is a timer.
- **Pagination or column narrowing on the two library selects.** Making the refetch *cheaper* is a
  different plan from making it *not happen*, and `SERIES_COLUMNS`/`ENTRY_COLUMNS` feed the whole
  domain layer.
- **Anything about offline support.** `prd/9`'s Constraints; this plan reduces network calls, it
  does not make any of them optional.

## Constraints

- **The backstop obligation is real and cannot be dismissed as a comment.** Realtime drops events on
  reconnect, channel error and quota — that is the vendor's own behaviour, not this repo's guess, and
  it is why Phase 10 polled. Any option that removes the timer says in the commit what now covers
  that case.
- **`staleTime: Infinity` must stay.** It is the design, and a finite value is the thing
  `queryClient.ts`:6-8 argues against. The fix is to stop invalidating, not to start expiring.
- **Whatever replaces the timer must survive sign-in and sign-out mid-session.** `realtime.ts`:79-81
  records the trap and the reason the AppState listener re-reads the session rather than closing over
  it: a closure over the session at `startLibraryRealtime()`-call time goes stale the moment the user
  signs in or out, "silently disabling this backstop for the rest of the app's life". A
  `refetchInterval` on the query has this property for free; a timer does not.
- **The cleanup path must stay exact.** `startLibraryRealtime` returns a disposer that clears the
  interval, the debounce, the channel and both subscriptions (`:95-101`). Anything added is disposed
  there, or the next `_layout.tsx` remount leaks it.
- **No behaviour change for a guest or an unlinked account.** Neither is special-cased today and
  neither should become so.
- **Web and native both.** The file is platform-agnostic and must stay so — `AppState` on native and
  focus on web are already the two halves, and no platform branch is added.
- **Every expected test figure derived on paper.** `CLAUDE.md`'s rule. Criterion 6's test asserts a
  *property* of the call (which keys a periodic refresh may touch), not a number read off a run.

## Edge cases

1. **Signed out.** The library hook keys by `'anonymous'` and is `enabled: false`; the interval today
   no-ops because `session` is null. Any replacement must also no-op rather than fetch for
   `'anonymous'`.
2. **Sign-in mid-session.** Today's timer picks the new session up on its next tick because it
   re-reads the session each time. A `refetchInterval` on the query picks it up because the query key
   changes. Both work; the constraint above is that neither closes over a session.
3. **Sign-out mid-session.** `resubscribeRealtime(null)` removes every library query and clears the
   disk blob. A surviving timer must not immediately re-create a query for the account that just
   left — `enabled: !!userId` is what prevents it, and it stays.
4. **The share dialog open across a tick.** Today it refetches under the user. After this plan it
   does not, which is criterion 2 seen from the UI side: the link on screen is the link that was
   read when the dialog opened, and a revoke/rename invalidates it explicitly already
   (`ShareRepository.ts`:146,174).
5. **A browser background tab.** Browsers throttle `setInterval` to roughly one firing a minute in a
   background tab, so today's timer keeps running at close to full rate while nobody is looking.
   `refetchIntervalInBackground: false` is what actually stops it; a hand-rolled timer cannot.
6. **A phone in the background.** The JS timer is suspended with the app, and the AppState listener
   invalidates on return. Unchanged by any option.
7. **Realtime unhealthy from the start** (quota exhausted, channel error on subscribe). Today the
   timer masks it. Under q3 option (d) the poll starts precisely here, which is the case the
   mechanism exists for; under (a) the user sees stale data until a focus or reconnect.
8. **Two devices, one account.** Unchanged — a write on one device is a `postgres_changes` event on
   the other, and that path is out of scope.
9. **A tick racing an optimistic write.** Already possible today and unchanged: the write sets the
   cache, the refetch returns the committed rows, and a rollback is driven by the write's own error
   path (`__tests__/libraryRollback.test.ts`).

## Open questions

### Asked alone — it decides how much of this plan is worth building

**q1. Measure a minute of an idle open app before choosing: how many selects does a tick actually
cost at your row count, and what does one library refetch cost in time?**

What to read: the dev server with the Library and "For you" both visited, the browser's network panel
filtered to `rest/v1`, left idle for five minutes; plus the Supabase dashboard's API/Database request
count over the same window. Expected on paper, from finding 2: **five requests per minute** — two for
`series`+`series_entries`, one each for `user_library_meta`, `taste_profiles`,
`recommendation_lists` — and **zero** AsyncStorage writes while nothing changes.

Why it is asked alone: if the measurement shows five a minute, criterion 1 is the plan and q3's
options are about the remainder. If it shows two (the derived queries inactive for a reason the
reading did not find), finding 2 is wrong about the mounting and this plan shrinks to q3 alone. If it
shows something other than a multiple of the table above, the reading is wrong somewhere and nothing
should be built until that is understood.

**Recommended: measure.** It is one dev-server session and it is the only unverified claim in the
file.

### Asked after q1

**q2. Does the AppState foreground invalidation (`realtime.ts`:85) get the same narrowing as the
timer?**

(a) Yes — a foreground is not a change event either, so the same argument applies.
(b) No — a foreground follows an unknown gap during which Realtime was definitely not listening, so
treating every derived read as stale is the safe answer.

**Recommended: (b), narrowed differently.** A foreground genuinely follows a blind window, and the
derived reads are cheap. But the right fix there is not `exact: true` — it is that a foreground
should invalidate the library and let the derived reads' own fingerprint logic decide, which is what
(a) produces. **This is the one question where the recommendation is weak and the two options
produce visibly different behaviour**, which is why it is asked rather than assumed.

**q3. What replaces the 60-second timer?**

(a) **Nothing.** Delete it and the constant; rely on Realtime, focus, reconnect and AppState. The
dropped-event-while-foregrounded case goes uncovered and is named as accepted in the comment.
(b) **A cheaper timer** — same `setInterval`, `exact: true`, a longer period (5–10 minutes).
(c) **`refetchInterval` on the library query** with `refetchIntervalInBackground: false`, so it polls
one query, only while mounted, only while focused.
(d) **A conditional backstop** — read `.subscribe((status) => …)`'s status and poll *only* while the
channel is not `SUBSCRIBED`, at today's 60 seconds.

**Recommended: (d), with (c)'s mechanics if the status proves unreliable.** It is the only option
that serves the stated purpose instead of approximating it: the backstop exists for when Realtime has
failed, and the client is told when Realtime has failed. It costs nothing in the healthy case, which
is every case. (a) is the smallest change and would be defensible, but it discards a real guard on
the strength of an argument about waste; (b) keeps the mechanism the first comment rejects and only
makes it rarer.

**q4. Does `PERIODIC_MS` survive, and under what name?**

(a) Delete it with the timer (if q3 is (a)).
(b) Keep the name and the value.
(c) Rename to say what it now is — `UNHEALTHY_POLL_MS` under (d), `LIBRARY_REFETCH_MS` under (c).

**Recommended: (c).** A constant called `PERIODIC_MS` is what let a conditional backstop read as an
unconditional one in the first place.

**q5. Which comment is rewritten, and does `queryClient.ts`:6-8 change at all?**

(a) Both — `queryClient.ts`:6-8 gains a sentence naming the one remaining time-based refresh and why
it does not contradict `staleTime: Infinity`; `realtime.ts`:15-18 is rewritten to describe what is
actually there.
(b) Only `realtime.ts` — `queryClient.ts`:6-8 becomes true by this plan and needs no edit.

**Recommended: (a).** `queryClient.ts`:6-8 is the comment that was *right* and was contradicted
elsewhere; a sentence pointing at the surviving mechanism is what stops the next round re-finding
this. Under q3 (a) it needs no edit and (b) is correct instead.

**q6. What does criterion 6's test assert, and where?**

(a) A source-text assertion over `realtime.ts`, in the style of `__tests__/apiCacheWriteIssued.test.ts`
and `__tests__/tasteProfileFunction.test.ts` — the periodic call site carries `exact: true` (or no
periodic call site exists).
(b) A pure predicate in `src/domain/` — "may a periodic refresh touch this key?" — tested directly,
the shape `persistedQueries.ts` uses for the same kind of decision.
(c) A behavioural test with a mock `QueryClient`, asserting which keys a tick marks stale.

**Recommended: (a).** `realtime.ts` imports `supabase` and `AsyncStorage` transitively and cannot be
imported under Jest, which is the same constraint that put `persistedQueries.ts` in `src/domain/`.
But (b)'s indirection buys nothing here: the decision is one boolean on one call, not a policy with
five cases. (c) is the most faithful and the most brittle.

**q7. Does `SPECS.md` or `CLAUDE.md` need a line?**

**Recommended: `CLAUDE.md` only, one clause.** Its Tech stack bullet says reactivity is "TanStack
Query … plus a Supabase Realtime subscription … that invalidates it on any remote change" — which is
true and stays true. If q3 is (d), the backstop is worth half a sentence there, because it is the
kind of mechanism a later session would otherwise delete as redundant. `SPECS.md` describes product
behaviour and none of this is visible in it.

**q8. One step or two?**

(a) **Two** — step 1 narrows the match (criterion 1, 2, 6: the unambiguous bug, no design choice in
it), step 2 does q3's replacement.
(b) **One** — both together, since they touch the same five lines.

**Recommended: (a).** Step 1 is a correctness fix with a recommendation that does not depend on q3's
answer, it is independently checkable, and it is the half that delivers most of the benefit. If q3
lands on (a) or (c), step 2 is small; if it lands on (d), step 2 has its own reading to do and should
not hold step 1 behind it.

## Steps (provisional until sign-off)

1. **Narrow the periodic invalidation** to `exact: true` (plus q2's answer for the AppState one), and
   the test from q6. **Check:** open the app, visit Library and "For you", leave it idle five
   minutes with the network panel filtered to `rest/v1` — the per-minute request count falls from
   five to one, and opening the share dialog twice issues one request. Failure looks like the count
   unchanged, or a screen that stops updating when another device writes.
2. **q3's replacement**, plus the comment rewrites from q5, `PERIODIC_MS`' fate from q4, and
   `CLAUDE.md`'s clause from q7. **Check:** write to the library from a second device (or the
   Supabase table editor) and confirm the first device still updates within the expected window;
   then, under (d), confirm an idle app issues **no** periodic request at all while Realtime is
   healthy. Failure looks like a remote change never arriving, or requests continuing on a timer.

Step order is not negotiable: step 1 is behaviour-preserving for everything except the four derived
keys, and step 2 rests on the narrowing being in place.

---

## SIGNED OFF 2026-11-20 — **the day it was written. Only two of the eight went to the user; the other six were settled by verification, q1 included. Both asked came back as recommended — and reading them together collapsed the plan from two steps to one and deleted the edit step 1 was going to make**

**The answers.** **q1 — not asked, resolved on paper** (finding 1 below). **q2 (a)** the AppState
foreground invalidation stays broad. **q3 — the reshaped (d)**: invalidate once on every re-entry
into `SUBSCRIBED`, poll only while the channel is not `SUBSCRIBED` (finding 2 changed this option's
shape before it was put up). **q4 (c)** rename the constant. **q5 (a)** both comments rewritten.
**q6 (a)** a source assertion, mutation-checked. **q7** one clause in `CLAUDE.md`. **q8 — CHANGED to
(b), one step**, by finding 3.

**Six findings, and the third is the one that changes what gets built.**

### 1. q1 did not need the dev server, and the answer is 3-or-5, not a flat 5

The unverified half was never the request count — it was **which screens keep their queries
mounted**, and that is readable from the installed renderer. From expo-router's vendored
`BottomTabView.js` (`build/react-navigation/bottom-tabs/views/`):

- `:175` — `const { lazy = true, … } = descriptor.options`, and `app/(tabs)/_layout.tsx` sets no
  `lazy`. So **a tab never visited has not rendered at all**, and its queries do not exist.
- `:178-179` — the lazy skip is `lazy && !loaded.includes(route.key) && !isFocused`, so **once a tab
  has been visited it stays rendered** for the life of the navigator.
- `:202` — `freezeOnBlur` is read from options and is **not set**, and `enableFreeze()` is called
  nowhere in `app/` or `src/`, so no blurred subtree is frozen either.

**So the per-minute cost is a step function of what the user has opened:**

| State | Queries active | Selects per tick |
|---|---|---|
| Library only, "For you" never visited this process | library, meta | **3** |
| After one visit to "For you" | library, meta, taste, recommendations | **5** |
| …with the share dialog open | all five | **6** |

Discover is a separate root (`discoverKeys`) and is unaffected throughout. **This is a derivation
from the installed source, which is what `CLAUDE.md` asks for over a figure read off a run** — so
the measurement is demoted from a blocking question to the step's own check, and nothing waits on it.

### 2. The status callback fires on channel failures, not on dropped messages — so q3's option (d) was incomplete as written

Read from the installed `@supabase/realtime-js` (via `supabase-js` **2.112.2**),
`dist/main/RealtimeChannel.js`: `subscribe(callback)` exists and the states are
`SUBSCRIBED` (`:170`, `:211`), `CHANNEL_ERROR` (`:157`, `:178`, `:205`) and `TIMED_OUT` (`:181`).
Every one of those is a **channel-level** event — a join failure, a binding mismatch, a socket
problem. **A message dropped by the server while the channel reports `SUBSCRIBED` changes no
status**, so "poll while unhealthy" would not have covered the quota case that `realtime.ts`:15-17
names first.

What the status *does* give is the one thing worth more than a poll: **a rejoin is observable.**
Re-entering `SUBSCRIBED` after a gap means events may have been missed during that gap, which is
precisely the reconnect and channel-error half of the comment's claim. So the mechanism is
**invalidate once on rejoin**, with the poll as the secondary cover for a channel that is down while
HTTP still works. **The quota drop remains uncovered and is named as accepted** — it is the one case
no client-side signal can see, and a 60-second timer only ever hid it behind an hour of waste.

### 3. q2(a) + q3's answer leave **no narrow invalidation anywhere** — so step 1's `exact: true` is deleted before it is written

This is the finding that changes the build. Trace every invalidation that survives:

| Site | Fires when | Broad or narrow |
|---|---|---|
| `realtime.ts`:29 (debounced) | a real `series`/`series_entries` change | **broad** — out of scope, finding 8 |
| AppState `'active'` | a foreground, after a blind window | **broad** — q2(a) |
| Rejoin into `SUBSCRIBED` | a gap just ended | **broad**, by the same reasoning as q2(a) |
| Poll while not `SUBSCRIBED` | a gap is in progress | **broad**, same |
| `AnimeRepository.ts`:101/:451/:477, `SyncRepository.ts`:33 | a real write | **broad** — out of scope |

**The distinction was never "periodic vs. not". It is "is a gap known to have occurred?"** — and
once the unconditional healthy-state tick is gone, *every* remaining invalidation follows a real
change or a known gap, where broad is the right answer. There is nothing left for `exact: true` to
qualify.

**So criterion 1 is met by deletion, not by narrowing**, and the PRD's two-step split loses its
point: step 1 would have added `exact: true` to a line step 2 deletes. **One step.** Criterion 1 is
restated as: *while the Realtime channel is healthy, nothing invalidates any of the five keys on a
timer* — which also delivers criterion 2, because a cache hit on the share dialog follows from
nothing marking it stale.

### 4. The two gap triggers must not double-fire, which decides how the new code is wired

With q2(a) keeping the AppState handler and q3 adding a rejoin invalidation, a phone returning to
the foreground can fire **both** — the socket rejoins *because* the app resumed. Both must go through
`requestInvalidate` (`realtime.ts`:25-31), whose 2000 ms debounce already exists for exactly this
("collapses a burst into a single refetch"), rather than calling `invalidateQueries` directly the way
`:91` does today. **One refetch, not two**, and it costs nothing to get right because the mechanism
is already in the file.

### 5. The rejoin invalidation must not fire on the *first* `SUBSCRIBED`

`:170`/`:211` fire the callback on the initial join too. Invalidating there would refetch the library
immediately after its first fetch — a doubled cold start, on every launch, which is the opposite of
what `prd/9` bought. The handler needs a "has this channel been subscribed before" flag, **reset
inside `resubscribeRealtime`** alongside the channel it belongs to, not module-global across
sign-ins.

### 6. The down-poll is tied to the channel's life, not the process's

`resubscribeRealtime(null)` (sign-out) removes the channel and every library query. A poll started
while the channel was down must stop **there**, not only in the disposer — otherwise signing out
during a network outage leaves a timer re-creating queries for the account that just left, which
`enabled: !!userId` makes harmless but which is exactly the "silently disabling this backstop for the
rest of the app's life" class of bug `realtime.ts`:79-81 already records. Clear it in three places:
on resubscribe, on reaching `SUBSCRIBED`, and in the returned disposer.

### Two things checked so nobody re-checks them

- **`enableFreeze()` is called nowhere**, and no tab sets `freezeOnBlur` — so there is no frozen
  subtree whose observers might or might not be live. Finding 1's table is the whole story.
- **`realtime.ts` cannot be imported under Jest** (it reaches `supabaseClient` and, through
  `queryPersister`, AsyncStorage) — the same constraint that put `persistedQueries.ts` in
  `src/domain/`. That is why q6 is a source assertion and not a behavioural test; the repo's
  precedents are `__tests__/tasteProfileFunction.test.ts` (asserts a function imports no MAL helper)
  and `__tests__/deadCode.test.ts`.

### The step as signed off — **one, and `exact: true` is not in it**

**Step 1.** In `src/repositories/realtime.ts`: delete the unconditional `setInterval` at `:89-93`;
rename `PERIODIC_MS` to `UNHEALTHY_POLL_MS` (same 60 s, now meaning the down-poll's period); pass a
status callback to `.subscribe()` that calls `requestInvalidate(userId)` on re-entry to `SUBSCRIBED`
(guarded per finding 5) and starts/stops the down-poll per finding 6; leave the AppState and
debounced handlers broad and otherwise untouched; rewrite the backstop comment at `:15-18` to
describe what is there and to name the quota drop as the accepted gap. In
`src/repositories/queryClient.ts`: add a sentence to `:6-8` naming the surviving mechanism, so the
comment that was right is also complete. Plus the `CLAUDE.md` clause (q7) and the source-assertion
test (q6), which asserts that no unconditional timer invalidates the library and that the rejoin
invalidation is guarded.

**The check, which is the whole plan in one observation and needs the dev server:** open the app,
visit Library and then "For you", leave it idle five minutes with the network panel filtered to
`rest/v1`. **Today that is 25 requests (five a minute, per finding 1); after this step it is zero.**
Then confirm the data still arrives: write to the library from a second device or the Supabase table
editor and watch the first device update within ~2 s. **Failure looks like** requests still appearing
on a timer, a remote change never arriving, or — the regression finding 5 guards — a doubled library
fetch on launch.
