# CHECKS.md — the list to work through

**This is a readable view of `build_plan.md`'s check gate, not a second source of truth.** When a
check passes, tell Claude and it gets ticked **here and in `build_plan.md`** in the same sitting. If
the two ever disagree, `build_plan.md` is right.

**12 of 37 gate checks left.** Nothing of the region move starts until they are all ticked.
*(Both files said "36" until 2026-11-10 — the lines are numbered 1–37 with no gaps, and 25 clear + 12 left = 37.)*

**Check against a local dev server, not the deployed site.** `origin/master` is three weeks behind
your working tree, so the live site would fail most of these for the wrong reason.

```bash
npx expo start --web        # browser checks  -> http://localhost:8081
npx expo run:android        # emulator checks
```

**How to report:** say the number and "pass", or describe what you saw. A screenshot is always
welcome — Claude compares it against the stored captures in `.design-review/capture/`.

---

## Done

- [x] **1.** `npx jest` figures all derive from inputs, not from the implementation *(cleared 2026-11-07)*
- [x] **2.** No existing watched/total figure moved in the test diff *(cleared 2026-11-07)*
- [x] **3.** The Library screen: "Part-way through", bars on part-way shows only, banner and grid on one edge, covers fade in *(cleared 2026-11-10)*
- [x] **4.** The × corner exit present and working on all six surfaces *(cleared 2026-11-10 — passed; two wants raised in the same sitting, both now in `build_plan.md`'s "What is still owed")*
- [x] **5.** The drop sheet: ticks stick, dismiss is not a cancel, no sheet on one entry, "Mark all" greyed when nothing is left *(cleared 2026-11-10)*
- [x] **6.** Drop reasons: six chips, survives a reload, unselects, and a newly-added Dropped show keeps its reason *(cleared 2026-11-10)*
- [x] **7.** The Add dialog: Watched ticks all, movie has no step 2, rows tap anywhere, Back keeps the choice, heading asks a question, dots and chip sizes right *(cleared 2026-11-10)*
- [x] **8.** The progress bars: movie one track, plan-to-watch none, finished none, part-way one, 5/5 seasons over 0/3 movies draws both halves *(cleared 2026-11-10)*
- [x] **9.** Share page beside the Library: same bars in both, two counts not one fraction, no "0/2 seasons" under a "Watched (forgot details)" show *(cleared 2026-11-10 — an earlier screenshot showing summed counts and stray bars was the three-week-old **deploy**, not the working tree)*
- [x] **10.** Series Detail's entry list: headings only when both kinds, rows tick anywhere, ⓘ popup, active chip scrolled into view, one attribution *(cleared 2026-11-10)*
- [x] **20.** The fifth status chip reads "Track marks" and fits on one line *(cleared 2026-11-10)*
- [x] **21.** Sidebar wordmark, page titles and Detail hero title all draw in Shippori Mincho, not a fallback serif *(cleared 2026-11-10)*
- [x] **22.** Recommend's sort chip reads "Best match" while the tab keeps its own name *(cleared 2026-11-10)*
- [x] **23.** Section headings across Discover, Recommend and Library read as one element *(cleared 2026-11-10)*
- [x] **25.** Account and login screens: guest conversion, the visibility toggle, and "Forgot your password?" on both branches giving one message that reveals nothing *(cleared 2026-11-10)*
- [x] **27.** Empty lists name what emptied them: Discover's two sentences differ, Recommended quotes both set filters and not the default chip, Clear filters restores in one press *(cleared 2026-11-10)*
- [x] **30.** An optional chip tap costs nothing: no refetch after drop-reason and season taps, a real recompute after Regenerate *(cleared 2026-11-10)*
- [x] **36.** Discover remembers what it fetched: rows survive a tab change, Retry refetches, an added show leaves the row with no new request *(cleared 2026-11-10)*
- [x] **24.** The error screen: readable with a working retry, the share page names reloading, no PII in the log *(cleared 2026-11-10 — `git status` confirms no throw was left behind)*
- [x] **32.** Every chip is the same chip: visible ticks, matching fills, live press states, and the Catch up / Recommended toggle unchanged *(cleared 2026-11-10)*
- [x] **34.** Supabase Redirect URLs list holds both reset-password entries *(cleared 2026-11-10 — it was **empty**, both added)*
- [x] **31.** No dead exits on cold screens: `/reconcile` and `/onboarding/new-shows` both exit to the Library after a cold refresh *(cleared 2026-11-11 — **both halves ran locally on `localhost:8081`**, so 2026-11-10's deployed-site split was unnecessary: localhost web MAL OAuth works, as `_shared/oauthOrigin.ts` intends. 31 is **no longer paired with 35**.)*
- [x] **26.** `DESIGN.md` read against the app, both widths and both appearances — no claim the app contradicts, no rule it keeps that the document omits, no second red *(cleared 2026-11-11 — the look half; the source-checkable half cleared 2026-11-10. **`prd/10-the-second-register.md` is not deletable yet**: plan 28 still owes check 15, Sitting D.)*
- [x] **11.** The phone register of 4–10 and 20, plus press feedback, real Paper icons, unclipped tab labels and the status-dot split *(cleared 2026-11-12, on the clean build from 28's three commands. Two items were also measured off a `uiautomator` dump rather than eyeballed: the three tab labels occupy **identical 42px boxes** — `Library [125,2257][235,2299]`, `Discover [469,2257][610,2299]`, `For you [841,2257][959,2299]` — so the two labels carrying a "y" get exactly the box the descender-free one does, with 53px of container below them; and `"Data from MyAnimeList"` appears **once**, at `[0,2073][1080,2157]`.)*
- [x] **12.** Empty states: an empty Library offers somewhere to go, Clear filters resets the search box and the count lens too, and the guest-exit dialog's number matches the Library *(cleared 2026-11-12, as a guest)*

---

## Sitting B — browser, the awkward ones · **CLEARED 2026-11-11**

Nothing left here. Every browser-only check is ticked; what remains is the emulator
(Sittings C and D), a fresh MAL account (E), and the odds and ends (F, G).

---

## Sitting C — Android emulator, light

```bash
npx expo run:android
```

- [ ] **13. "Check for new shows".** Rows read `Season 1` / `Movie 1`; a tap in a row's right-edge padding ticks it; no row reads "· 0 episodes" beside an airing badge. **One Piece draws with no checkbox at all**, long titles truncate to one line, and **"Mark all" leaves One Piece alone**.
  **Fails if:** the count includes One Piece — it'd be added watched with an empty arc list.

- [ ] **14. The onboarding screens at full width** — nothing clipped, no margin that was not
  there before. **THREE OF FIVE PASSED 2026-11-12: `login`, `privacy`, `account`.**
  **The line said "four" and there are five** — a stale count, corrected here to name them.
  **What is left is `import` and `new-shows`, and neither is reachable without MAL linked:**
  `app/(tabs)/index.tsx:345` routes a non-MAL account straight past `onboarding/import`, and
  `new-shows` is only ever pushed from the "Check for new shows" result, which
  `SyncRepository.ts:25` makes return 0 when MAL is not linked. **So those two pin to check 13**
  and run in the same sitting as the MAL sign-in that line 28 is also waiting on.

---

## Sitting D — Android emulator, dark

```bash
adb shell cmd uimode night yes      # then reload Metro
adb shell cmd uimode night no       # to switch back
```

- [ ] **15. Library → Series Detail → Discover → For you, in both appearances.**
  **Look for in dark:** the **native header bar is themed** (no white bar over the dark page); the Discover hero is **not the brightest thing on screen** and its search field is legible; an open dialog's scrim is **warm, not violet-grey**; depth reads as **three levels** — page, then a card, then a dialog — with **no lighter halo** around any card.
  **Then switch to light:** nothing may have changed **except three known pixels** (the header's text ink, For you's selected segment, and a dialog's scrim).
  **Fails if:** you find any *other* light-mode change. That's a failed step, not a tweak.

---

## Sitting E — a fresh MAL-linked account

The only sitting needing a clean account.

- [ ] **16. Import.** Runs behind a progress bar to a populated Library; no checklist; the banner names a real number; a relaunch does **not** re-import.

- [ ] **17. The review screen.** Settle a show two different ways; search narrows the list but **not the counter**; a relaunch holds every settlement. **One Piece** still reads "Tracked by story arc" and still doesn't tick.

- [ ] **18. Nothing gets overwritten.** A won't-watch, a manual status and a like all survive "Check for new shows", and nothing anywhere offers to **replace** your library.

---

## Sitting F — odds and ends

- [ ] **19. The model's error path.** Set `GROQ_API_KEY=invalid`, redeploy both model functions (`--use-api --yes`). "For you" must show **the function's own sentence with its HTTP status**, not a generic error. **Restore the real key afterwards.** Also: with a library too small to profile, the "Describe your taste above" notice is **gone**, and no text anywhere says "deterministic ranking".

- [ ] **28. A clean native build.** — **THREE OF ITS FOUR PARTS PASSED 2026-11-12. One thing
  left, and it is yours: sign in with MyAnimeList on the emulator.** Nothing is blocking it — you
  said this sitting simply was not the time, and no failure was seen. What ran, all clean:
  `npm ci` (exit 0), `npx expo prebuild --clean` (exit 0 — `android/` deleted and regenerated,
  which is what **deleted the stale August bundle**), and `npx expo run:android`
  (**BUILD SUCCESSFUL in 5m 18s**, APK installed as `com.amith.animetracker`, Metro bundled 1892
  modules, **no module could not be resolved** — so plan 22g's three deletions are proven clean).
  **Yesterday's `npm ci` blocker is gone for good**: port 8081 was free, nothing held
  `node_modules`, and no manual step was needed. The emulator was booted by the agent
  (`Samsung_Galaxy_S21`, `emulator-5554`) and the app is loading from Metro on a **pinned dev URL**,
  not an embedded bundle.
  **Consequence worth having: Sittings C and D are unblocked.** The artifact that cost an hour on
  2026-11-10 no longer exists on the device.
  **Still true of the one remaining part:** it is the only flow the three removed packages were ever
  near, so the line cannot be ticked without it. If sign-in ever *fails* rather than going unrun,
  that is this check failing and it blocks Sitting E too.
  Original line follows.

- [ ] **28 (as written).** Its own sitting — nothing else here rebuilds the native project.
  ```bash
  npm ci && npx expo prebuild --clean && npx expo run:android
  ```
  Then **sign in with MyAnimeList**.
  **Fails if:** the build can't resolve a module, or MAL sign-in no longer completes.

- [ ] **29. "Mark all" is one transaction.** Series Detail → **Mark all** on a part-way show with at least one film. Then reconcile → **Watched everything** on another. Each reports a count matching what was outstanding and leaves every row ticked. Then the same on **One Piece** — open it afterwards and **every arc checkbox must be ticked**, not just the entry.
  **Fails if:** a missing-function error, a count that disagrees, or One Piece reading watched with empty arcs.

- [ ] **33. What the owner's screens say.** Both widths.
  - **Recommended on a phone**, unfiltered: a **complete result card in the first screenful**, no scrolling. One **Filters** button reaching all four controls, and its badge counting only filters that **narrow** — changing the **sort** must never move it.
  - **The Library header**: a rollup like "48 series · 112/180 seasons, 24/40 movies watched", whose **figures match your `/s/<slug>` subheading exactly**.
  - **Library → Part-way through**: one sentence beside the Count row explaining why a show carries two numbers — present the moment the row is, on phone **and** browser, with nothing to hover.
  **Fails if:** the figures disagree between header and share page, the badge counts the sort, a TV-only library reads "0/0 movies", or that sentence only appears on hover.

- [ ] **35. The whole password reset, end to end.** *(Unblocked now that 34 is ticked.)* On the **deployed** web app: "Forgot your password?" → follow the email link → set a new password → **log in with it on the phone**. Then three failure paths: **open the same link twice** (reads as "ask for a new one", button reaches the account screen); **edit one character of the token** (same dead-link screen, never white); and confirm you're **signed out** afterwards.
  **Fails if:** a white screen, a link landing on the login gate, a password that doesn't take, or a session left signed in.

---

## Sitting G — LAST, and treat it as a stop

- [ ] **37. The cache paints and never crosses accounts.**
  **Part one:** sign in, let the Library paint, then **force-close and reopen** — the Library is on screen **immediately** and refreshes underneath, no spinner first. Reload the web app with the network throttled — content first.
  **Part two, the one that matters:** **sign out and sign in as a different account** (a guest will do), watching the whole way in. **No trace of the first account's library or share link, at any moment.** Open the share dialog on the second account — it must *fetch*, not show something already there. Both widths.
  **If you see any flash of the first account's data — stop everything and say so.** That is the one failure on this whole list that means reverting code, not fixing it.

---

## Not part of the gate, but still owed

These don't block the region move. Clear them whenever.

- [ ] **A.** Refresh "For you" once, then in the SQL editor: `select count(*) from api_cache where key like 'resolve:%'` — must be **non-zero**.
- [ ] **B.** Open Discover with the Network tab open; then `select key from api_cache where key like 'browse:%' order by key` — **three rows** after one visit.
- [ ] **C.** `bash scripts/region-cutover/wizard.sh`, answer **n** — must print "19 stages", show the gate, and exit saying nothing was touched. *(Mostly done 2026-11-10; just confirm it printed "19 stages".)*
- [ ] **D.** Read `GLOSSARY.md` term by term against `SPECS.md`'s data model — every status name appears exactly once, nothing contradicts.
- [ ] **E.** `npx jest && npx tsc --noEmit`, then read `__tests__/consentGate.test.ts`'s names against `prd/18`'s table.
- [ ] **F.** In a **private window**: the app opens on the privacy notice *before* any account exists. Accept → login. Sign in, then Account → "What this app stores" says you accepted. Sign out and back in — **the stored date must not move**. Then a share link in another private window: no notice, no gate. Then the emulator, fresh install, once through "Continue without an account".
- [ ] **G.** `npx jest && npx tsc --noEmit`, then read `__tests__/meterAnnouncement.test.ts`'s first 21 names against `prd/19`'s tables.
- [ ] **H. Needs TalkBack.** On the emulator with TalkBack on, swipe to a part-way "Currently watching" show: it reads **title, status, progress**, in that order, **once**. Same in the grid. Same on Reconcile. Then a finished show and a "Watched (forgot details)" one — **neither announcement may have changed**. TalkBack off: nothing visible has moved.
- [ ] **I.** Deploy first: `npx supabase functions deploy taste-candidates --use-api --yes`. Then open **For you**, refresh once with the Metro console visible, and **tell Claude both `[plan36 probe]` lines' numbers**. The first refresh is slower by design. Fails if the list got shorter or `ungroupableGenerated` is above zero.

---

# What to do after all of this

**1. Confirm your Supabase plan allows two active projects at once.** You need the old one alive as your only rollback.

**2. Run the region wizard** and answer **yes** at stage 1 this time:
```bash
bash scripts/region-cutover/wizard.sh
```
19 stages. It walks you through each one and checks after each.

**3. Set aside one evening with your phone or emulator to hand** — stage 17 re-links MyAnimeList, and sign-in may be down between two stages.

**4. Bail at stage 6 if the speed test disappoints.** It probes the new project before any data moves. Under ~120ms and you carry on; unchanged and you stop, having lost nothing.

**5. Three stages can't be undone by git:** stage 5 creates the project, stage 14 writes your library into it, stage 16 repoints the app. Everything else is reads and checks, and the old project stays untouched the whole way.

**Separately, whenever you like:** send the MAL §4(b) notice
([docs/research/mal-4b-notice.md](docs/research/mal-4b-notice.md)). It doesn't block anything, and
it isn't waiting on the gate.
