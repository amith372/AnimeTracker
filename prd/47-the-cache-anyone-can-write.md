# prd/47 — The cache anyone can write

**Round thirty-one, 2026-11-20. Plan 61.** The first of two PRDs written in one sitting, the
standing one-per-sitting rule having been suspended by the user for this sitting only.

The carried entry, in full, as `build_plan.md` held it:

> `api_cache` rows can be overwritten with arbitrary values by any signed-in account.
> `20260812000000_direct_postgres.sql`:65-74 gives `authenticated` both `insert` and `update` with
> `with check (true)`/`using (true)`, so any account can replace any row's `json`, and the table is
> shared across every account and `anon`-readable by design. Key *shape* is constrained, the payload
> is size-capped, and `fetched_at` is trigger-stamped — nothing constrains the value. Sign-up is
> open and anonymous sign-in is enabled, so the writer need not own anything. **The only honest
> fixes are Postgres-side**, which is why it shares nothing with plan 60. One claim in that
> migration's own comment is suspect and unverified — "a guest's cache write always fails" reads as
> pre-Phase-12, since an anonymous Supabase user holds the `authenticated` role.

**The defect is real and verified. The prescription is wrong, and it is wrong in the direction that
would have produced a plan that does not fix anything.**

---

## What was verified in the sitting, and what it changed

### 1. The grant is exactly as described, and all three existing guards constrain shape, never value

`20260812000000_direct_postgres.sql`:60-74, read in the file:

- `api_cache_read_all` — `for select to authenticated, anon using (true)`.
- `api_cache_write_auth` — `for insert to authenticated with check (true)`.
- `api_cache_upd_auth` — `for update to authenticated using (true) with check (true)`.
- `grant select, insert, update on public.api_cache to authenticated;`

No delete for `authenticated`, deliberately and with its reasoning in the comment. So a row cannot
be destroyed by a client, and that half of the design holds.

The three things that *are* constrained, and each one's limit:

| Guard | Where | What it stops | What it does not stop |
|---|---|---|---|
| `api_cache_key_shape` | `20260812`:28, widened by `20261021` and `20261023` | arbitrary-key spraying | any value under a well-formed key |
| `api_cache_json_size` | `20260812`:30 — `pg_column_size(json) < 200000` | table bloat | a 3KB fabricated detail payload |
| `trg_api_cache_stamp` | `20260812`:48-52 | pinning a poisoned row past every TTL | the poisoning itself, for 30 days |

So the exposure is **content, and only content** — which is the precise form the entry gives it, and
the one worth keeping, because it rules out the two attacks a reader would otherwise worry about.

### 2. "The only honest fixes are Postgres-side" is false, and it is the entry's load-bearing claim

**No Postgres-side mechanism can validate provenance.** A check constraint sees one row's `key` and
`json` and nothing else; it cannot distinguish a response MAL served from one a client invented. The
strongest Postgres-only guard available is a *payload-to-key binding* — for a `detail:v5:<id>` key,
require `json->>'id'` to equal the key's trailing id — and that stops only the mismatched case. A
fabricated row with the right id and a wrong title, wrong genres, wrong art URL and wrong
`related_anime` satisfies it completely. For `recs:` and `browse:` there is no analogous binding at
all, and for `resolve:` the mapping *is* the payload, so binding it to the key is a contradiction in
terms.

**The honest fix is provenance: the write must be authored by something that holds the MAL
credential.** That is an Edge Function change plus a grant revocation, not a constraint. The entry
had the diagnosis right and the remedy inverted, which is the ninth round running that a carried
entry has been wrong on close reading, and the second where the error was in the prescription rather
than the finding.

**It also means the entry's reason for not folding into plan 60 does not hold as stated** — both
plans are about what a public Edge Function will accept and do. Not folding is still right, for a
different reason: plan 60 is signed off, scoped to input validation on one function, and this plan
changes a grant and three functions. **Declining the fold is unchanged; the argument for it is
replaced.**

### 3. The stale comment is confirmed stale, and the repo already carries the correction

`src/repositories/apiCache.ts`:33-41 states it in full, and correctly: an anonymous sign-in carries
`role=authenticated` with `is_anonymous: true`, which `api_cache_write_auth` admits, "so a guest's
writes do land". It even names the cost of the confusion — "reading 'a guest cannot write this
table' is part of what made an empty table look expected for two plans."

So **one sentence in one applied migration is the only wrong copy**, and the client file is right.
The repo's precedent for this exact situation is in that same migration: `20260812`:19-27 corrects
its own key-shape comment in place and says why — "this file is already applied everywhere, so only
the comment is corrected here." **Edit the comment, never the DDL, of an applied migration.**

### 4. The write cannot simply move server-side for all four key spaces — two are client-derived

There are four key spaces, not the two or three a reader of the migration would expect:

| Key | Built at | What is stored | Origin |
|---|---|---|---|
| `detail:v5:<id>` | `apiCache.ts`:215 | the raw `AnimeDetailDto` | MAL response, verbatim |
| `recs:v1:<id>` | `apiCache.ts`:236 | the raw `AnimeRecommendationsDto` | MAL response, verbatim |
| `browse:v1:<subject>:<offset>` | `apiCache.ts`:305 | `toNodes(...)` — the nodes array | MAL response, envelope stripped |
| `resolve:v2:<normalized>` | `apiCache.ts`:355 | a `ResolvedTitle` | **client-derived** |

`getTitleResolutionCached` settles the last one in its own docstring (`apiCache.ts`:342-344): "The
caller supplies `resolve` because the matching decision is domain logic and belongs in src/domain,
not in a cache — this function owns the key space and the TTL and nothing else." Moving that write
server-side means moving the matching decision into an Edge Function, against `CLAUDE.md`'s
"Edge Functions are MAL proxies, never a second home for domain logic." **So `resolve:` cannot be
server-authored, and that is a convention decision already taken, not a new one.**

`browse:` is different and movable: `toNodes` is an envelope strip (`DiscoverRepository.ts`:68-79
passes `getRanking(...).then(toNodes)`), mechanical in the same way `mal-import`'s closure
bookkeeping is — the one named exception the convention already carries.

### 5. So the grant is per-key-space, not all-or-nothing — which nothing in the repo has noticed

An RLS `with check` is an expression over the row. It can say *which keys* a client may write:

```sql
with check (key ~ '^(browse|resolve):')
```

That is the mechanism the entry needed and did not have, and it turns an all-or-nothing choice into
a four-way one. `detail:` and `recs:` become `service_role`-only — written by the function that made
the MAL call — while the spaces that cannot move stay writable by `authenticated` as a documented,
bounded residual.

### 6. `mal-anime-detail` and `mal-recommendations` have no cache at all

Only `mal-import` imports `_shared/apiCache.ts`. The grep hit in `mal-anime-detail/index.ts` is a
*comment* referring to the client file, not an import; the function body is six lines and calls
`malGetPublic` unconditionally. `mal-recommendations` is the same shape.

**So server-authoring `detail:`/`recs:` means giving those two functions a cache they have never
had**, using the `_shared/apiCache.ts` that already exists for `mal-import` and already shares the
client's exact key space and TTL. That is the cheap half of this plan, not the expensive half.

### 7. Today the `anon` reader can never warm the cache, and this fixes it as a side effect

`api_cache_write_auth` is `to authenticated` only, so the public share page's session-less reader
misses and warms nothing, every time. `apiCache.ts`:37-41 names this as the reason the write-back is
fire-and-forget. Once the write is server-authored, a public function warms the cache for everyone
including that reader. **A performance gain, mentioned so it is not mistaken for the motive.**

### 8. What poisoning each key space actually buys, since the severity differs by an order of magnitude

- **`detail:`** — the worst by a distance. The stored DTO carries `title`, `main_picture`,
  `genres`, `num_episodes`, `synopsis`, `studios` **and `related_anime`**. `related_anime` is what
  `groupIntoSeries` reads, so a poisoned detail row does not merely mis-draw a tile: it changes the
  shape of a user's series tree at import and at monthly sync, and those derived rows are written to
  `series`/`series_entries` and persist after the cache row ages out. `genres` feeds the taste
  profile. `main_picture` is a URL the app loads.
- **`recs:`** — arbitrary MAL ids into the "For you" candidate pool.
- **`browse:`** — the whole Discover grid for a ranking page or a season, including attacker-chosen
  titles and image URLs, on the first screen a new user sees.
- **`resolve:`** — a generated title maps to the wrong *real* show, or to `null` (suppressed). The
  least bad of the four: whatever id comes back is then read through `detail:`, which this plan
  makes trustworthy, so the data displayed is genuine MAL data about the wrong show.

**That ordering is why the partial fix in finding 5 is worth taking rather than holding out for a
complete one**: it closes the two spaces that can corrupt stored, derived state and leaves the two
that can only mislead a screen.

### 9. The client's `select` must stay, and so must `anon`'s

Not in scope and not a question. The read is the entire warm path — a Discover tile on a warm cache
costs one Postgres select and zero function invocations — and `anon` needs it for the share page.
**This plan revokes write, never read.** Any step that touches `api_cache_read_all` is out of scope.

### 10. A latency trap this plan must avoid, named because the obvious design walks into it

"Move the cache server-side" read naively means the client stops reading the cache and calls the
Edge Function every time, which turns a warm detail lookup from one Postgres select into one
function invocation — and Recommendations expands hundreds of candidates. **The shape that avoids it
is: client keeps the read, loses the write; the function gains both.** A miss costs what it costs
today; a hit is unchanged. Written down here because getting this backwards would be a visible
regression sold as a security fix.

### 11. `__tests__/apiCacheWriteIssued.test.ts` asserts the client *does* write, on both paths

It exists for the 2026-11-13 bug where every client write silently never left the process (a
postgrest-js builder is a lazy thenable, so a bare `void` on one sends nothing). It asserts the
write is issued for the **bulk** path via `getAnimeDetailCachedMany` and the **single** path via
`getBrowsePageCached`.

`detail:` is the bulk path. Removing its client write **makes that test's bulk assertion assert
nothing**, and the lazy-thenable trap still applies to whichever write-backs remain. So the test is
**narrowed, not deleted**: the single path keeps an assertion, and the bulk form's assertion moves to
a key space that still writes client-side, or goes away with its reason recorded. Either way the
mutation check has to be re-run — the test's own header says reverting one site to a bare `void`
fails exactly one test today, and that property is what has to survive.

### 12. The grant cannot be read back from this machine

`npx supabase db dump` needs Docker, which this environment does not have, so a constraint or grant
cannot be verified locally. **The verification is a live insert that must fail, run by the user in
the SQL editor** — the same shape as plan 51's q7 check, and for the same reason.

---

## Problem

`api_cache` is a shared table that every account and every session-less reader reads, and that any
signed-in account — including a guest, who needs no email and no invitation — may write any value
into, under any of the four well-formed key shapes. Nothing in the database or in the app constrains
what a row's `json` contains, and nothing distinguishes a row MAL served from a row a client made
up.

The app then treats those rows as MAL data. It draws them under a "Data from MyAnimeList"
attribution line, derives series structure from `related_anime` inside them, and writes that derived
structure into `series`/`series_entries`, where it outlives the cache row that produced it.

**Likelihood is low and should be stated as low:** the app is personal, single-developer and
non-commercial, nobody is looking for it, and there is no evidence any row has ever been poisoned.
**The reason to fix it anyway is that the fix is cheap, the blast radius reaches stored state rather
than just a screen, and this project's standing posture is to stay far from the line rather than to
sit on it.**

## Success criteria

1. A signed-in account (and a guest) can no longer write a `detail:` or `recs:` row. Verified live,
   by an insert that must fail.
2. `detail:` and `recs:` rows are written by the Edge Function that made the MAL call, as
   `service_role`, so every row in those two key spaces came from `api.myanimelist.net`.
3. Warm-path latency is unchanged: a cache hit still costs one Postgres select from the client and
   zero Edge Function invocations.
4. The `anon` reader's misses now warm the cache (finding 7) rather than warming nothing.
5. `api_cache_read_all` is untouched; `anon` and `authenticated` keep `select`.
6. The stale "a guest's cache write always fails" sentence is corrected in place, and no applied
   migration's DDL is edited.
7. `apiCacheWriteIssued.test.ts` still fails if a remaining client write-back loses its `.then()`,
   checked by mutation and not assumed.
8. Whatever residual stays writable by `authenticated` is written down — in the migration and in
   `prd/15`'s neighbourhood of accepted risks — with what it would take to close it.

## Scope

**In:**

- One migration: replace `api_cache_write_auth` and `api_cache_upd_auth` with key-scoped policies;
  correct the stale comment in `20260812000000_direct_postgres.sql` (comment only).
- `_shared/apiCache.ts`: generalise from detail-only to a key-space-agnostic read/write pair.
- `mal-anime-detail` and `mal-recommendations`: cache-first read, write-back on miss.
- `src/repositories/apiCache.ts`: `detail:` and `recs:` stop writing client-side; the read stays.
- `__tests__/apiCacheWriteIssued.test.ts`: narrowed, with its mutation check re-run.
- A source-reading test that the client no longer writes the server-authored key spaces.
- The user's live check.

**Out, explicitly:**

- **Any change to `select`** for `authenticated` or `anon` (finding 9).
- **Moving `resolve:`'s matching decision server-side** (finding 4) — a convention decision already
  taken, and reopening it is not this plan's business.
- **A payload-to-key check constraint.** It is the weaker mechanism (finding 2) and adding it beside
  the real fix buys nothing for the spaces that move. It stays available for the residual and is
  named in q4 rather than assumed.
- **Wiping the table.** `CLAUDE.md` is explicit that the shared cache is never wiped wholesale, and
  there is no evidence of a poisoned row; the 30-day prune turns the whole table over on its own.
- **Plan 60's input validation.** Not folded (finding 2's revised reason).
- **Any `fields` change**, which would require a version bump on both halves.

## Constraints

- **The client's read stays, the write moves** (finding 10) — not "the cache moves".
- `_shared/apiCache.ts` and the client must keep identical key spaces and TTLs. `CLAUDE.md` is
  explicit: if the field lists diverge, the version segment must diverge too. **This plan changes
  neither, so no version segment moves and no warm cache is thrown away.**
- `mal-anime-detail` and `mal-recommendations` are **public** (`malGetPublic`, no session). The
  write-back therefore runs as `service_role` on behalf of an unauthenticated caller, which is the
  point, and must not start requiring a session.
- The monthly-sync function **must keep re-fetching `related_anime` uncached** — a cache hit there
  is a bug, not an optimisation (`CLAUDE.md`). Nothing in this plan may give it a cache.
- `SyncRepository`'s new-season check calls the *uncached* client wrapper (`mal-anime-detail`'s own
  header note). Adding a cache *inside* that function would silently cache the one call that must
  not be cached — **so the function needs a way to be asked for a fresh read**, and that is q3.
- Edge Function writes must be `await`ed, not fire-and-forget: an invocation can be torn down the
  moment it returns, cancelling an in-flight write. `_shared/apiCache.ts` already says so.
- A failed cache write must never fail the request that produced the data.
- No Docker here, so nothing about the live grant can be read back (finding 12).

## Edge cases

- **A row poisoned before this lands** stays until its TTL expires and the daily prune removes it.
  Within 30 days for `detail:`/`recs:`; a year for `resolve:`, which stays writable anyway.
- **A `detail:` row written by the old client and a new one written by the function** are
  byte-comparable: both are the same DTO at the same `fields`. No mixed-shape window.
- **`mal-import` already writes `detail:` as `service_role`** and needs no change — it is the
  precedent this plan generalises.
- **The 200KB cap applies to the function's writes too.** A pathological MAL response that exceeded
  it would now fail inside the function rather than in a swallowed client write; it must stay
  best-effort there.
- **A guest's `browse:`/`resolve:` writes keep working**, which is required: a guest browsing
  Discover is a supported path and must keep warming what it can.
- **Search is still not cached**, by type and by constraint (`CacheableBrowseQuery` has no `SEARCH`
  member). Nothing here may give it a key.
- **An attacker who already holds a poisoned `detail:` row's derived output** — wrong
  `series_entries` written at import — is not undone by this plan. Nothing short of a re-import
  would, and that is out of scope; it is named because it is the reason the fix is worth taking.

## Open questions

### Asked alone — it decides the plan's shape

**q1. Which of the four key spaces become `service_role`-only?**

- **(a) `detail:` and `recs:` only. Recommended.** The two that store a verbatim MAL response, so
  the move is mechanical and the convention is untouched. Closes the space that corrupts stored
  derived state (finding 8). Residual: `browse:` and `resolve:`.
- (b) `detail:`, `recs:` **and `browse:`.** `toNodes` is an envelope strip and arguably mechanical
  (finding 4), so this is available — but it changes `mal-discover`'s response shape, and
  `mal-discover` is the one function plan 60 is already rewriting. Closes the Discover grid too.
  Residual: `resolve:` alone.
- (c) All four. Requires moving the matching decision into an Edge Function, against a convention
  the code states in terms (finding 4). **Not recommended**, and if it is wanted it is a separate
  decision about the convention, not a step here.
- (d) None — take the payload-to-key constraint instead, and accept that fabricated-but-well-formed
  rows remain. **Not recommended** (finding 2).

*(b) is the better answer if the user is willing to touch `mal-discover` while plan 60 is unbuilt;*
*(a) is recommended because it is the version with no ordering constraint against another plan.*

### Asked after q1

**q2. Does `browse:`/`resolve:` keep writing client-side, or stop caching?** Recommended: **keep
writing.** They are a real latency win and the residual is bounded and disclosed. The alternative —
dropping those two key spaces entirely — would re-introduce exactly the tight loop `20261021`'s
header argues guardrail #3 forbids.

**q3. How does `SyncRepository`'s new-season check stay uncached once `mal-anime-detail` caches?**

- **(a) An explicit `fresh: true` in the request body. Recommended.** The caller already knows it
  wants a fresh read; the client's `bypass` option is the same idea one layer up.
- (b) A separate function for the sync path. More code, same effect.
- (c) Leave the monthly-sync function's own MAL calls alone and only cache the client-facing path.
  Already true — the monthly sync does not call `mal-anime-detail` — but it does not cover
  `SyncRepository`'s button, which does.

**This is the one question where getting it wrong is silent**: a cached new-season check reports no
new seasons and nothing looks broken.

**q4. Does the residual get a payload-to-key check constraint anyway?** Recommended: **no, for
`browse:`/`resolve:`** — neither has a binding to express (finding 2). Asked because the answer for
a *future* key space might differ, and because saying no here is what keeps someone from adding one
later believing it was overlooked.

**q5. Where does the residual get written down?** Recommended: **the migration's header plus a
cross-reference from `prd/15`'s inventory**, which is already the file that holds this project's
named-and-accepted risks. Not `CLAUDE.md` — it is large and load-bearing already, and two of the
last five PRDs were documentation-accuracy plans for that reason.

**q6. Does the stale sentence get corrected in place, per the repo's own precedent?** Recommended:
**yes** (finding 3). Comment only, DDL untouched.

### The test and the check

**q7. What does the source-reading test assert?** Recommended: that `src/repositories/apiCache.ts`
contains no `upsert`/`insert` on `api_cache` reachable from `detailKey`/`recsKey`, expressed as the
two bulk helpers no longer passing a writer. A source scan, with a **named allowlist** of the
write-backs that legitimately remain — the two-entry-allowlist shape plan 58's q5 settled on.

**q8. What is the user's live check?** Recommended: in the SQL editor, as their own user,
`insert into api_cache (key, json) values ('detail:v5:1', '{}'::jsonb)` — **a refusal is the pass** —
then the same insert with a `browse:v1:ranking:all:0` key, which must **succeed** under (a)/(b)'s
residual. **Both halves are needed**: an "expect a refusal" that passes because the whole table is
unwritable would hide a broken Discover.

## Steps

1. **q1 alone, then q2–q8 in one round.** Nothing is written before q1 comes back.
2. **The migration** — key-scoped `insert`/`update` policies, the comment correction, the residual
   written into the header. The user applies it; the check is q8's insert pair.
3. **`_shared/apiCache.ts` generalised** — key-space-agnostic read/write, `mal-import` unchanged in
   behaviour. Unit-tested where it is pure.
4. **`mal-anime-detail` and `mal-recommendations` gain cache-first read + awaited write-back**, plus
   q3's fresh-read escape. One deploy with step 2's migration already applied.
5. **The client's `detail:`/`recs:` write-backs go**, the reads stay, and
   `apiCacheWriteIssued.test.ts` is narrowed with its mutation check re-run.
6. **q7's source test**, and the residual's cross-reference from `prd/15`.

Steps 2 and 4 are one deploy in the sense that order matters: the migration must land before the
client stops writing, or there is a window where nothing warms `detail:` at all.
