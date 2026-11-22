# prd/53 — The keys that deny the filters

**Round thirty-six, 2026-11-22. Plan 67.** The first round to start with an **empty** inherited
pool — `build_plan.md`'s "The candidates for round thirty-six" said so in those words — so the
round had to sweep for its own candidate before it had anything to offer. The banner named the two
directories to sweep (`app/` and `src/components/`, the Edge Functions and the repositories having
been swept twice over by rounds thirty-three and thirty-four) and said that **"nothing to write" is
a legitimate outcome**.

The sweep found **two** candidates, so a choice was offered, and the user picked this one. The other
is carried forward in `build_plan.md`.

**There was no inherited entry to verify, so this file's first job is different from its
predecessors':** nothing was claimed in advance, so nothing could be found wrong. What replaces that
section is a record of **what the sweep checked and cleared**, and of **three claims this round made
to itself and then killed** — the dramatic version of the defect did not survive contact with
`node_modules/`, and the honest version is smaller and better evidenced.

---

## What the sweep verified, and the three claims it killed

### 1. The defect, stated exactly

`app/s/[slug].tsx`:285-291, verbatim:

```tsx
    <FlatList
      data={rows}
      // By index, which is correct here and not a shortcut: the response carries no ids by design,
      // and this list is rendered once per load with no reordering, insertion or removal for an
      // index to get wrong.
      keyExtractor={(_, index) => String(index)}
```

**The first clause is true. The second is false.** `rows` is the end of a three-stage filter chain,
all in the same component, all driven by chips the viewer taps:

| Line | What it does | Driven by |
|---|---|---|
| `:176-178` | `byBucket` — `bucket === 'ALL' ? all : all.filter(…)` | the status sidebar, `bucket` (`:128`) |
| `:180-187` | `byKind` — narrows to series-only or movies-only | the kind lens, `scope` (`:132`) |
| `:200-202` | `rows` — `activeGenre ? byKind.filter(…) : byKind` | the genre chips, `genre` (`:133`) |

So the list is **not** "rendered once per load". It is re-rendered with a different, shorter array on
every chip tap, and removal is the one mutation an index key cannot survive: drop the row at index 0
and **every** subsequent row's key moves down one, so each cell is handed a different show while
keeping the same key — and therefore the same component instance and the same DOM/native view.

### 2. The symptom is the cover art, and the vendor documents it as the reason the fix prop exists

`SeriesRow` (`:560-635`) holds no state of its own, so a reused cell re-renders its text correctly
and instantly. The exception is the one child that holds state **inside** itself:
`CoverImage` (`:622`) → `expo-image`'s `<Image>`, with `transition={180}` and **no `recyclingKey`**
(`src/components/CoverImage.tsx`:49-59).

From the installed `expo-image` **57.0.2**, `src/Image.types.ts`:227-235, verbatim:

> Changing this prop resets the image view content to blank or a placeholder before loading and
> rendering the final image. This is especially useful for any kinds of recycling views like
> [FlashList](https://github.com/shopify/flash-list) **to prevent showing the previous source before
> the new one fully loads.**

That is the symptom, named by the vendor: tap a genre chip and the cell at index 3 keeps drawing the
**previous** show's poster beside the new show's title until the new URL loads, then crossfades. On
the one route in this app that a stranger sees, with no session and no account.

### 3. Web honours `recyclingKey`, although the type docs say it does not — and this is load-bearing

`Image.types.ts`:232-233 tags the prop `@platform android` / `@platform ios` **only**. That tag is
wrong for this version, and it matters, because the share page's realistic audience is a browser
holding a URL.

`src/ExpoImage.web.tsx` destructures `recyclingKey` (`:76`), folds it into the animation key
(`:54-57`, `:103`, `:136`) and passes it to `AnimationManager` (`:177`); and
`src/web/AnimationManager.tsx`:125-128, verbatim:

```tsx
  const [prevRecyclingKey, setPrevRecyclingKey] = React.useState<string>(recyclingKey ?? '');
  if (prevRecyclingKey !== (recyclingKey ?? '')) {
    setPrevRecyclingKey(recyclingKey ?? '');
    setNodes(initialNode ? [initialNode] : []);
  }
```

Dropping every mounted node back to `initialNode` **is** "resets the image view content to blank or
a placeholder". So the prop works on all three platforms this app ships to. **Do not read the
`@platform` tags as a reason to reject the option** — that is the trap this finding exists to
disarm.

### 4. CLAIM KILLED — "the share page is one of several recycling sites". It is the only one.

Every `FlatList`/`SectionList` in `app/` and `src/components/` was listed and its `keyExtractor`
read. There are **twelve**, and eleven key by an identity:

- `discover.tsx`:196 `s.key`; `:288`, `:364` `String(s.rootMalId)`
- `(tabs)/index.tsx`:716 `String(item.id)`; `:892` `String(item.id)`
- `recommend.tsx`:666 `String(item.entry.id)`; `:1348` `String(s.rootMalId)`
- `new-shows.tsx`:281 `String(s.rootMalId)`
- `reconcile.tsx`:278 `row.key`
- `series/preview.tsx`:307 `String(entry.malId)`
- `series/[id].tsx`:712 `String(entry.id)`

`app/s/[slug].tsx`:290 is the twelfth and the **only** index key in the repo. Uuids and MAL ids do
not collide, so no other list hands an existing key a different item. **The defect is one site, not
a class** — which is the argument for fixing it at the site and the argument against a sweeping
change to `CoverImage`'s thirteen call sites.

### 5. CLAIM KILLED — "`EntryImageDialog` is a second recycling site". It is not, but something else is there.

`EntryImageDialog` stays mounted while `entry` toggles, so the round expected the same defect: open
the popup for season 1, close, open for season 2, see season 1's cover. **It does not happen**, and
the reason is structural: `src/components/EntryImageDialog.tsx`:69-72 renders an
`<ActivityIndicator />` **instead of** `CoverImage` while `loading`, so the image is unmounted
between opens and remounts with the new URL already in hand. Checked so no later round re-checks it.

**What the reading did turn up there is a different mechanism and is explicitly out of scope:** the
effect that sets `loading` runs *after* the render in which `entry` changed, so for one paint the
reopened dialog can draw the previous entry's `imageUrl` at full size. One frame, a different cause
(state-update ordering, not view recycling), a different file, and not what the user chose. Recorded
in `build_plan.md` as a candidate so the reading is not paid for twice.

### 6. CLAIM KILLED — "index keys also make the list slower". They make it faster, and that is not a point in their favour.

A reused cell **re-renders**; a re-keyed cell **unmounts and remounts**. So index keys are the
cheaper of the two in React terms, and a performance argument for this change would be backwards.
**The cost is correctness only.** Stated here because `prd/9` made this screen's loading time a
success criterion, and a future reader should not expect this plan to move it.

### 7. "No ids by design" is a spec, not an accident — so the obvious fix is the one that is closed

`SPECS.md` §9, verbatim: the function "returns a hand-built whitelist — **no ids**, no entry titles,
nothing about the sharer but the nickname they typed", and "§4(f) is about people, which is why no
address, MAL username, MAL user id or account id goes near it."
`src/repositories/sharedLibraryMapping.ts`:19-21 says the same at the type: *"No id, no MAL id, no
title."*

So **adding a stable key to the payload is a spec amendment**, not an implementation detail. There is
a real distinction available — a `series` row's uuid identifies an anime record, not a person, and
§4(f)'s reasoning as `SPECS.md` records it is about people — but "no ids" is written flatly, the
whitelist is hand-built on purpose, and `__tests__/sharedLibraryFunction.test.ts` exists to hold the
function to it. **That is q1, and it is asked alone**, because a yes makes three of the other
questions moot and a no closes the option set down to what the client can do by itself.

### 8. What else the sweep cleared, recorded so no later round re-runs it

- **Every `catch` block in `app/` and `src/components/` — fifteen of them — sets a user-facing
  message or routes to an error state.** None swallows. The nearest thing to an exception,
  `new-shows.tsx`:196, looked like one and is not: it returns to `READY` *and* calls `setSaveError`
  (`:200`).
- **All four bare `.then()` calls with no `.catch` are safe, and provably so.**
  `AddSeriesDialog.tsx`:124, `EntryImageDialog.tsx`:35, `series/preview.tsx`:77 and
  `series/[id].tsx`:137 consume `getSynopsis` and `getEntryPreview`, and **both repositories catch
  internally and resolve to a null/empty value** (`SynopsisRepository.ts`:21-29,
  `EntryImageRepository.ts`:21-31). No unhandled rejection, no spinner that cannot stop. This
  extends round thirty's `app/`-only finding to `src/components/`.
- **No leaked timer or listener.** There is no `setInterval`, `setTimeout` or `addEventListener`
  anywhere in `app/` or `src/components/` except `discover.tsx`:114-123's `BackHandler`, which
  removes its subscription in the effect's cleanup.
- **No state initialised from a prop**, and both dialogs that outlive their subject reset explicitly
  on it (`AddSeriesDialog.tsx`:98-112 on `series`, `ShareListDialog.tsx`:70-78 on `visible`).
- **No hardcoded colour outside the token system** except `#FFFFFF`/`#fff` where it sits on a brand
  gradient (`s/[slug].tsx`:670-672, `AppChip.tsx`:201, `series/preview.tsx` banner), which is
  deliberate and documented at each site.
- **25 of 27 `Pressable`s carry an accessibility role, label or state.** The two that do not are the
  round's *other* candidate and are carried forward, not folded in here.

---

## Problem

The public share page keys its list by array index while three chip filters remove rows from that
list, so a tap re-keys every cell below the first removal. The one child that holds state across the
re-render is the cover image, which — per `expo-image`'s own documentation of the prop this app does
not pass — keeps drawing the previous source until the new one loads. The result is a poster paired
with the wrong title, for as long as the new poster takes to arrive, on the only route in the app
served to someone with no account. The comment above the key says this cannot happen, and gives as
its warrant a property of the list ("no reordering, insertion or removal") that the same component
contradicts seventy lines above.

## Success criteria

1. **Tapping any of the three filters never pairs a poster with another show's title.** Not for a
   frame, not for the length of a network fetch.
2. **The fix is evidenced, not assumed.** Whichever option is taken, the mechanism it relies on is
   the one read out of the installed package in findings 2 and 3 — not the `@platform` tags, which
   are wrong for this version.
3. **The comment at `:287-289` agrees with the component it sits in.** Either the list genuinely
   cannot reorder/insert/remove, or the comment stops saying so. No third option.
4. **The three filters still mean exactly what they mean today.** No change to `bucket`, `scope` or
   `genre`, to the counts in the sidebar, to `deriveScopedSeriesStatus`, or to which rows a filter
   shows.
5. **No change to the wire format unless q1 says so**, and if it does, `SPECS.md` §9 and
   `sharedLibraryMapping.ts`:19-21 are amended in the same commit — a payload that no longer matches
   the sentence saying what it contains is worse than the defect.
6. **A Jest test pins whatever identity rule is chosen**, so a later hand cannot return to an index
   key without the test failing. If the chosen fix has no pure function in it, criterion 6 is
   discharged by saying so at sign-off rather than by inventing one.
7. **Nothing about the owner's Library changes.** Eleven lists already key by identity; none of them
   is touched.

## Scope

**In:**

- `app/s/[slug].tsx` — the `keyExtractor` at `:290`, its comment at `:287-289`, and the `CoverImage`
  call at `:622` (whichever of the two the sign-off chooses; possibly both).
- `src/components/CoverImage.tsx` — a `recyclingKey` pass-through prop, **only if** the chosen option
  needs one. It is the single place the app draws cover art, so the prop belongs there rather than
  at the call site, and it stays optional and unused by the other twelve callers.
- `supabase/functions/shared-library` + `src/repositories/sharedLibraryMapping.ts` +
  `__tests__/sharedLibraryFunction.test.ts` + `SPECS.md` §9 — **only if q1 says yes.**
- One Jest test, per criterion 6.

**Out, explicitly:**

- **The other eleven lists.** Finding 4: every one keys by a uuid or a MAL id, and none can hand an
  existing key a different item. Touching them would be change without a defect.
- **`CoverImage`'s twelve other call sites.** An optional prop nobody else passes is not a change to
  them.
- **`EntryImageDialog`'s one-frame stale cover.** Finding 5 — real, different mechanism, different
  file, recorded as its own candidate.
- **The other sweep candidate** (the two unlabelled `Pressable`s, `series/[id].tsx`:367 and
  `series/preview.tsx`:361). The user chose between them; folding the loser in would undo the
  choosing.
- **`transition={180}`.** The crossfade is the documented design (`CoverImage.tsx`:21-25) and is
  right everywhere else. Deleting it would hide this symptom by removing a feature, which is the
  wrong direction and would regress all thirteen sites.
- **Anything about the status sidebar's counts, the genre list, the empty states, or the page's
  two-register layout.** None of it is implicated.
- **Any new information about the sharer on the page.** `SPECS.md` §9's §3(c) note names this as the
  clause a "show who shared it" feature would run into. This plan adds nothing about a person, and
  a stable row key is not information about a person — but the boundary is named so the commit
  cannot be read as drifting across it.
- **Performance.** Finding 6: the correct fix is the more expensive of the two in React terms.

## Constraints

- **The payload's identity-free shape is a compliance decision with a test behind it.** Finding 7.
  It can be amended, by the user, in the open — not worked around quietly and not treated as an
  implementation detail.
- **`CoverImage` is the one way this app draws a poster**, and its header comment (`:1-18`) exists
  because thirteen screens once each made their own four decisions about radius, placeholder and
  transition. A fix that puts `recyclingKey` at one call site and not in the component would start
  that divergence again in the one file written to end it.
- **Titles are not guaranteed unique within a library.** A series is grouped by root MAL id
  (`SPECS.md` §3), and two distinct roots can carry the same English title — a remake and its
  original are the standing example. So "key by title" is not a safe identity on its own, and any
  composite proposed in q2 has to say what happens on a collision.
- **The page derives nothing of its own** (`sharedLibraryMapping.ts`:6-10). A key is not a
  derivation, but nothing in this plan may compute a status, a count or a label.
- **No session, no storage, no analytics on this route** (`SPECS.md` §9). A key that persisted
  anything would breach that; none of the options does.

## Edge cases

1. **Two series with the same title, same type and same entry count** — the collision a composite key
   has to answer for. React warns on duplicate keys and reconciles the second as if it were the
   first, which is today's behaviour for every row. So a composite **degrades to the current bug for
   the colliding pair and fixes it for everyone else**; a `recyclingKey` fix has no collision case at
   all. This asymmetry is q2's real content.
2. **A series with `coverUrl === null`.** `CoverImage` draws the placeholder ground and nothing else
   (`:32`, `:56`). A `recyclingKey` derived from the URL would be `''`/undefined for every such row,
   so two adjacent cover-less rows share a recycling key — harmless, since neither draws artwork,
   but it means the key must not be *only* the URL if it is meant to identify the row.
3. **A filter that empties the list.** `rows.length === 0` renders `ListEmptyComponent` (`:293-302`)
   and no cells, so there is nothing to re-key. Unaffected either way.
4. **A one-row library.** `all.length === 1` is already special-cased in the subheading (`:260`). One
   cell, one index, nothing to shift.
5. **A filter tap on a warm image cache.** The new poster is already decoded, so the mismatch may be
   invisible. **This is why the check must be run with the network throttled or on a first visit** —
   a pass on a warm cache proves nothing, and a check written without that clause would pass before
   the fix.
6. **Clearing a filter back to ALL.** Rows are *inserted*, which shifts indices the same way removal
   does. Same defect, same fix; worth naming because the comment's "no insertion" is wrong in both
   directions.
7. **The kind lens (`scope`) with no genre or bucket set.** `scope` both filters (`:180-187`) and
   re-derives each row's status (`:570-583`), so a lens tap changes what the cell says *and* which
   show it is. The text is correct immediately; only the poster lags.

## Open questions

### Asked alone — it decides whether the option set has three members or two

**q1. May the shared-library payload carry a stable, opaque per-row key?**

`SPECS.md` §9 says "no ids", `sharedLibraryMapping.ts`:19-21 repeats it, and
`__tests__/sharedLibraryFunction.test.ts` holds the function to the whitelist. The `series` row's
uuid is available server-side and identifies an anime record rather than a person, so the §4(f)
reasoning §9 records does not obviously reach it — but the sentence is flat and the whitelist is
hand-built on purpose.

- **(a) No — the payload stays identity-free, and the fix is entirely client-side.** The spec, its
  test and its reasoning stand untouched; the plan is one or two files. **Recommended.** The symptom
  has a documented remedy that needs no identity (finding 2), so a spec amendment would be buying
  with a compliance decision something the client can do for nothing.
- **(b) Yes, a fresh opaque key per response** (not the row uuid — a per-request value), with
  `SPECS.md` §9 and the mapping comment amended in the same commit. Fixes reconciliation properly
  and leaks nothing stable across responses, but it is a wire-format change, a function change and a
  spec edit for a cosmetic defect.
- **(c) Yes, the `series` row uuid.** Simplest server-side, and the one option that puts a durable
  identifier for the owner's row on a public page. Not recommended: it is exactly the shape the
  "no ids" sentence was written against, and it would be defended afterwards rather than decided
  now.

### Asked after q1

**q2. If q1 is (a), what is the client-side fix?**

- **(a) Pass `recyclingKey` through `CoverImage` and give it the row's cover URL at the share
  page's call site.** Fixes the symptom at the only place state survives the re-key, with no
  identity needed and no collision case (edge case 1). **Recommended.**
- **(b) Replace the index key with a composite** (`type`, `title` and entry count, say). Fixes the
  reconciliation rather than the symptom, and is the honest reading of the comment — but it
  degrades to today's bug on a true duplicate and silently calls two shows one show.
- **(c) Both.** Belt and braces; the composite's collision case is then covered by the
  `recyclingKey`.
- **(d) Key by index but include the filter state in the key** (`${bucket}-${scope}-${genre}-${i}`),
  forcing a full remount on every tap. Fixes it bluntly and throws away every cell on every tap,
  including the ones that did not move.

**q3. Does `CoverImage` get the prop, or does the share page call `expo-image` directly?**

- **(a) `CoverImage` gets an optional `recyclingKey`, defaulting to undefined.** **Recommended** —
  the Constraints' reason: that file exists so no screen draws a poster its own way.
- **(b) The share page imports `Image` from `expo-image` for this one row.** Rejected on sight, but
  written down so the commit can say why.

**q4. What does the comment at `:287-289` become?**

- **(a) It states the truth: the list *is* filtered, index keys are wrong for that, and here is what
  carries identity instead.** **Recommended** — criterion 3, and the comment is currently a trap for
  the next reader (it reads as "already considered, don't worry").
- **(b) Delete it.** Loses the one genuinely useful fact in it — that the payload carries no ids by
  design, which is why there is no obvious key.

**q5. What pins this, per criterion 6?**

- **(a) A pure helper for whatever identity/recycling value is chosen, plus a test over it,
  including the cover-less and duplicate-title cases.** **Recommended** if q2 lands on (b) or (c),
  where there is a real rule to pin.
- **(b) No test; record at sign-off that q2(a) has no pure function in it and that the check is the
  user's.** Honest if the fix is a single prop pass-through — a test asserting "this prop is
  passed" tests React, not this repo.

**q6. Is the check runnable on the dev server, or does it need the deployed page?**

The share page needs a live slug. `ShareListDialog` can mint one against the linked Supabase project
from a dev build, and `siteOrigin()` falls back to `window.location.origin` on web
(`CLAUDE.md` Setup/secrets), so `localhost:8081/s/<slug>` should serve it.

- **(a) Dev server, web, with the browser's network throttled.** **Recommended** — edge case 5 makes
  throttling the load-bearing part, and no deploy is needed.
- **(b) The deployed Render site.** Still owed from Phase 12 and not a dependency this plan should
  acquire.

**q7. Does this plan touch `app/s/[slug].tsx`'s header comment or `DESIGN.md`?**

- **(a) No.** The layout, the two registers and the 900px breakpoint are all unchanged.
  **Recommended.**
- **(b) Yes — add a line to `DESIGN.md` about cover identity in recycled lists.** Only if q2 lands on
  something general enough to be a rule, which (a) is not.

**q8. Anything to say in `CLAUDE.md`?**

- **(a) No.** One site, one prop, no architectural rule. **Recommended.**
- **(b) A Conventions line: "a list whose data is filtered keys by identity, never by index."** True,
  but it would be a rule written for a single violation that this plan removes.

## Steps (provisional until sign-off)

1. **The fix at the share page**, per q2 and q3 — the `CoverImage` prop and/or the key, plus the
   corrected comment (q4). One or two files. **Check:** the user's, per q6 — open a shared link on
   web with the network throttled, tap a genre chip, and watch whether any poster stays on the
   previous show. Failure looks like a cover that belongs to a row that is no longer there.
2. **The test**, per q5 — or, if q5 lands on (b), this step does not exist and the sign-off says so.
3. **Only if q1 is (b) or (c):** the payload key, the function, its test and the `SPECS.md` §9
   amendment, in one commit. **Check:** the user's — reload a shared link and confirm nothing about
   the page changed.
