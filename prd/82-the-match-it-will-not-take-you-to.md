# prd/82 — the match it will not take you to

**Status: SIGNED OFF 2026-12-11, every question as recommended.** Claims check letter **`CB`**.
q1 = **(a), badge not dim** — a dimmed control conventionally means "you cannot press this", which
is the opposite of the truth here. q2 = **(a), the all-tracked state only**, with (b) recorded as
the obvious follow-up: the dead end is the defect, and the hiding is a design choice nobody has
complained about. q3 = **include the browse grid**, since it shares `ResultsGrid` and has the same
dead end. q4 = **a sibling hook**, leaving `useTrackedMalIds`' `Set` alone for the callers that want
membership and nothing else.

**On the one-per-sitting question above: it stands, and no apology is owed** — the PRD was the right
purchase for "keep going", and it is signed as written.

**This is the second PRD written in one sitting, against the standing one-per-sitting rule, and
that was a judgement call made at your direction** — "keep going with the fairness migration and the
Discover state". The fairness migration is plan 81 and is built. Coding this one instead would have
broken the harder rule (no code before sign-off) to keep the softer one, so the PRD is what "keep
going" bought here. **If you would rather this had waited, say so and it goes back on the pool.**

---

## Problem

**Discover's search is a dead end for a show you already track.** Search "Frieren", already have it,
and the screen says *"Every match is already in your library."* — and stops. It knows the show
exists, knows you own it, and will not take you to it. The one thing a person wants at that moment,
the series page, is the thing the screen declines to offer, and the only route is to back out,
switch to Library, and search again in a different box.

Worse, the sentence reads as a refusal rather than as information. It is accurate and it is
unhelpful, which is the specific combination the plan 22e work was about when it split this message
from the "check the spelling" one.

### Where it comes from in the code

`useDiscoverResults` filters on the way out, deliberately so that a show added from this very screen
vanishes with no refetch:

```ts
const fetched = result.data.series;                              // DiscoverRepository.ts:479
const shown = fetched.filter((s) => isNotTracked(s, tracked));   // :480
```

`fetched` is the unfiltered array and **the only place the tracked matches still exist**. It is used
to derive `allTracked` and then dropped; `DiscoverState`'s `READY` carries `shown` alone. So the data
needed to fix this is already fetched and already in hand — it is thrown away one line later.

### What is *not* available, and is the actual cost of this plan

A card has to link somewhere, and the series page is keyed by the **local series id**
(`app/series/[id].tsx`). Search results are MAL results carrying a `malId`. The existing
`useTrackedMalIds()` returns a `Set<number>` — membership only, no id. So this needs a
`malId → series id` lookup that does not exist today, derived from the same library query, and that
is the one genuinely new piece of machinery here.

---

## Success criteria

1. Searching for a show you already track takes you to it in one tap.
2. The route is the real series page, by local id — not a second copy of the detail screen and not a
   preview.
3. A tracked match is visually distinguishable from an addable result, so the grid does not look
   like it is offering to add something you own.
4. No new MAL call. Everything this needs is in `fetched` and in the library query already.
5. A show added from Discover still disappears from the addable results with no refetch — the
   property the out-filter exists for, which this must not break.
6. The "check the spelling" and "not a TV series or a movie" messages are untouched. They name
   different causes and neither becomes a list.

---

## Scope

### In

- `DiscoverState`'s `READY` gains the tracked matches.
- A `malId → series id` reactive lookup beside `useTrackedMalIds`.
- `ResultsGrid`'s empty branch, for the `allTracked` cause only.
- A tracked-match card, or row, per q1.

### Out, explicitly

- **Any change to the two other empty causes.** `emptyMessage` and `notGroupableMessage` stay exactly
  as they are.
- **The sectioned home screen.** Its rows are browse lists that have always hidden tracked shows;
  this is about the state where that hiding leaves nothing.
- **Adding, editing or marking from Discover.** A tracked match links out; it grows no status
  control. That is the series page's job and duplicating it here is a second place to keep correct.
- **Searching your own library from Discover.** Tempting adjacent feature, explicitly not this: the
  Library has its own search and this plan is about not dead-ending, not about a second search index.
- **Any change to what is cached.** `discoverKeys`' payload stays account-free, which is why the
  filter runs on the way out in the first place.

---

## Open questions

**q1 — what does a tracked match look like?** Three candidates:

- **(a) The same poster card, visibly marked** — dimmed or badged "In your library", tapping opens
  the series page instead of the add dialog. Most consistent with the grid around it; the risk is
  that a dimmed card reads as disabled rather than as a link.
- **(b) A compact row list** under a heading like "Already in your library", below whatever addable
  results there are. Unmistakably a different kind of thing, and cheap; it introduces a second
  result presentation on the screen.
- **(c) The same card, unmarked**, relying on the heading alone.

**Recommendation: (a) with a badge rather than a dim**, reusing the badge treatment the Library's
`NEW` chip already establishes, because criterion 3 wants "not addable" read at a glance and a
dimmed control conventionally means "you cannot press this" — the opposite of the truth here.

**q2 — and this is the real scope decision: only when *every* match is tracked, or always?**

- **(a) Only in the all-tracked state.** Minimal, exactly what the review asked for, and leaves the
  partial case as it is today: search "Attack on Titan", own season 1, and the tracked seasons stay
  hidden while the untracked ones show.
- **(b) Always** — tracked matches shown under their own heading whenever any exist, with untracked
  ones above. Consistent (the screen stops ever hiding a match), and strictly more useful, but it
  changes a screen that is working for everybody rather than fixing a dead end for one case. It also
  interacts with criterion 5: the "added from this screen" show would now move from one section to
  the other rather than vanishing, which is arguably better feedback and is certainly a different
  behaviour from the one that was designed.

**Recommendation: (a)**, and record (b) as the obvious follow-up. The dead end is the defect; the
hiding is a design choice that has not been complained about.

**q3 — does the browse "View All" grid get the same treatment?** It shares `ResultsGrid` and has the
same dead end ("Everything in this list is already in your library"), but a browse list is up to
hundreds of entries where a search is a handful, so (b)-style always-show would be a much bigger
change there. If q2 is (a), this costs nothing and I would **include it** — the all-tracked state of
a browse list is just as dead an end, and the code is shared. Confirm?

**q4 — where does the lookup live?** `useTrackedMalIds` is in `AnimeRepository.ts` and returns a
`Set`. Either add a sibling `useTrackedSeriesIdByMalId(): Map<number, string>`, or widen the existing
hook and migrate its callers. **Recommendation: a sibling.** The `Set` has other callers that want
membership and nothing else, and a `Map` where a `Set` is meant invites a reader to think ordering or
identity matters.

**q5 — what does an entry-level match link to?** A MAL search result is a *season*, and grouping
means the library row is the *series*. Tapping "Attack on Titan Season 3" should open the Attack on
Titan series page — which the `malId → series id` map gives directly, since entries carry the series
id. Worth stating because the obvious implementation (look up by root MAL id) would miss exactly the
case where the match is a later season, which is most of them.

---

## Edge cases

1. **A match whose series was deleted between the fetch and the tap.** The series page handles a
   missing id already; nothing new is needed, but the map is built from the live library query so it
   will usually have gone from the grid first.
2. **Two MAL ids mapping to one series** — normal, since a series holds many entries. The map is
   many-to-one and that is correct.
3. **A guest.** Has a library like anyone else; nothing special.
4. **A tracked match that is not groupable.** Cannot happen: if it is in the library it was
   groupable. Stated so nobody adds a guard for it.
5. **Every match tracked *and* none groupable.** `discoverEmptyCause` already owns the precedence
   between the two flags and they can never both be true, so this is decided and not re-litigated
   here.
6. **An empty search box.** `DISCOVER_IDLE` is a `READY` with an empty `series` and both flags
   false, so it must not render a heading for zero tracked matches.

---

## Implementation plan

Assumes q1 (a), q2 (a), q3 include, q4 sibling hook. Re-cut if any of those move.

1. **The lookup** — `useTrackedSeriesIdByMalId()` beside `useTrackedMalIds`, derived from the same
   library query, memoized on it. Its own test.
2. **Carry the matches** — `DiscoverState`'s `READY` gains `trackedMatches: ReconcileSeries[]`,
   populated from `fetched` minus `shown`, empty in every state but the all-tracked one under q2 (a).
   `DISCOVER_IDLE` and the three other `READY` constructions updated.
3. **The card** — the tracked-match presentation per q1, with the badge.
4. **`ResultsGrid`'s empty branch** — when `allTracked`, render the heading plus the matches instead
   of the sentence; the other two causes unchanged.
5. **Tests** — the map, the state field, and a source-shape assertion that the two untouched
   messages are still reached by their own causes (criterion 6).
6. **Check `CB`** — a search for a show you own, on web and on a device.
