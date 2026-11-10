# CHECKS.md — the list to work through

**This is a readable view of `build_plan.md`'s check gate, not a second source of truth.** When a
check passes, tell Claude and it gets ticked **here and in `build_plan.md`** in the same sitting. If
the two ever disagree, `build_plan.md` is right.

**34 of 36 gate checks left.** Nothing of the region move starts until they are all ticked.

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
- [x] **34.** Supabase Redirect URLs list holds both reset-password entries *(cleared 2026-11-10 — it was **empty**, both added)*

---

## Sitting A — browser, wide window, signed in, light mode

The biggest sitting. Clears 13 checks.

- [ ] **3. The Library screen.**
  **Look for:** page loads with your shows; the left status list says **"Part-way through"** (not "Watched X/Y"); thin bars appear under **part-way shows only** (none under finished, none under plan-to-watch); the orange "looks unfinished" banner and the cover grid **end on the same right edge**. Then hard-reload (`Ctrl+Shift+R`) — covers **fade in** from grey, no flash.
  **Fails if:** page errors, the list still says "Watched X/Y", a finished show draws a full bar, or the banner runs wider than the grid.

- [ ] **4. The × corner exit.** Visit Library, For you, Catch up, the preview link, a cold `/series/<id>` tab, and Remove from that tab.
  **Look for:** the × and its caption present and working on each.
  **Fails if:** missing anywhere, or it lands you somewhere unexpected.

- [ ] **5. The drop sheet.** Mark a show Dropped on a multi-season show.
  **Look for:** ticks stick; dismissing is not a cancel; a one-entry show gets **no sheet**; "Mark all" skips a won't-watch entry. Then the tricky one — on a two-entry show, mark one season watched and one won't-watch: **"Mark all" must be greyed out**.
  **Fails if:** "Mark all" is enabled but marks nothing and says "Nothing left to mark".

- [ ] **6. Drop reasons.** Six chips; survives a reload; tapping again unselects. Add a **new** show as Dropped-with-reason — the reason sticks. A one-entry show gets chips and no season picker.
  **Fails if:** a reason is lost on reload, or a new show loses its reason.

- [ ] **7. The Add dialog** (from Discover).
  **Look for:** choosing "Watched" ticks all seasons; "Dropped" draws partial; a **movie has no step 2**; a row is tappable anywhere, not just the checkbox; Add stays on screen; Back keeps your choice. Plus: the dialog's heading **asks a question**, its five status rows carry **coloured dots**, and the chips are a proper finger size.
  **Fails if:** any row only responds on the checkbox, or the dialog loses your choice on Back.

- [ ] **8. The progress bars, everywhere.**
  **Look for:** a standalone movie draws **one** track; a plan-to-watch show draws **none**; a finished show draws **none**; a part-way show draws **one**; and a show with 5/5 seasons but 0/3 movies draws **both halves**.
  **Fails if:** a plan-to-watch or finished show still draws an empty bar.

- [ ] **9. Your share page beside your Library.** Open `/s/<your-slug>` in one tab, Library in another.
  **Look for:** the same show draws the same bars in both; the subheading reads **two counts** ("12/18 seasons, 2/4 movies"), never one summed fraction; a **"Watched (forgot details)"** show shows **no** "0/2 seasons" under it, while a dropped one still shows its own. Check with **one show and with fifty**.
  **Fails if:** one summed fraction appears, or a big empty gap sits between the genres and the figures.

- [ ] **10. Series Detail's entry list.**
  **Look for:** "Seasons"/"Movies" headings appear **only** on a show that has both; every row ticks from anywhere on the row; the ⓘ opens the popup; the **active status chip is scrolled into view**; no row reads "· 0 episodes"; exactly **one** "Data from MyAnimeList" on the wide layout (in the sidebar footer).
  **Fails if:** two attribution lines appear, or the hero looks like a frame around nothing.

- [ ] **20. The fifth status chip** reads **"Track marks"** — not "Auto", not "From watch marks" — and fits on one line.

- [ ] **21. The serif font.** Sidebar wordmark, page titles, Detail hero title all draw in **Shippori Mincho**, not a fallback serif.
  **Fails if:** headings look like a generic system serif.

- [ ] **22. No two controls with the same name.** On Recommend: the **sort** chip reads **"Best match"** while the **tab** keeps its own name.
  **Fails if:** two controls 60px apart are both called "Recommended".

- [ ] **23. Section headings match.** Across Discover, Recommend and Library: sentence case, one size, no tracked capitals, and none overlapping what it labels.

- [ ] **25. The Account and login screens.** Convert a guest to a real account.
  **Look for:** the password manager offers to save it; the visibility toggle works; **no control is disabled without a reason next to it**. On the login screen: no slash in "Or create/log into an account"; the two text links look like different choices. Then **"Forgot your password?"** must sit under the password field on **both** the signed-out and the guest branch, with the MyAnimeList line under the form on both — **identical** whether the email box is empty, holds nonsense, or holds your own address. Press it empty → it asks for an email. Press it with any address → **one sentence that does not reveal whether that address has an account**.
  **Fails if:** the link or line is missing from the guest branch, **or the message changes depending on what you type** — that last one is the whole point of the feature.

---

## Sitting B — browser, the awkward ones

- [ ] **27. Empty lists name what emptied them.**
  **Discover:** search nonsense ("zzzxqq"), read the sentence. Then search a show you already track in full, read it again. **The two must differ**, and only the second may mention your library.
  **Recommended:** set **Movies only** + **50+ episodes** until it empties. The sentence must quote **both** of those and **not** the genre chip. "Clear filters" restores the list in one press without touching the sort chip.
  **Catch up:** same, with a genre picked.
  **Fails if:** a nonsense search claims everything is already in your library, or a sentence names a chip sitting at its default.

- [ ] **30. An optional chip tap costs nothing.** Needs an account with a taste profile. Open Recommended, let "For you" settle. Then Detail → **Dropped** on a finished show, pick a reason, change it, tick a season or two. Back to Recommended.
  **Look for:** the list renders **instantly, no "Fetching…" line at all**. Then press **Regenerate** on the taste card and return — that one **must** recompute.
  **Fails if:** it recomputes after the chip taps, or doesn't after Regenerate, or recomputes on every single visit.

- [ ] **31. No dead exits on cold screens.** Browser only. Work the reconcile queue to zero (or open `/reconcile` with nothing unfinished), then **refresh the page**: "Back to your library" must actually land you on the Library. Then open **`/onboarding/new-shows`** directly in the address bar on a MAL-linked account, let it say "You're up to date", press **Done** — same.
  **Fails if:** either button is inert after a refresh. The failure is a tap with **no response at all**, so press twice before calling it slow.

- [ ] **32. Every chip is the same chip.** Eleven chip sites, in **both window widths and both light/dark**: Library filter chips, Recommended's genre row and sort chip, drop-reason chips, Detail's status row, the preview screen's chips.
  **Look for:** a **selected** chip's **checkmark is visible**; the chip still looks like its neighbours; it still reacts to a press. Then glance at the **Catch up / Recommended** toggle — it must look exactly as before.
  **Fails if:** a selected chip has an invisible tick, a chip's fill no longer matches its neighbours, or that toggle's label has gone pale.

- [ ] **36. Discover remembers what it fetched.** Both widths. Open Discover, let all three rows load. **Leave the tab and come back — rows already there, no spinner, no "Fetching details (12/25)…"**. Then submit a search, leave, come back to it. Then force a section to fail (Network tab → offline) and press **Retry** — it must refetch. Then **add a show** and confirm it leaves the row at once **with no new network request**.
  **Fails if:** a spinner or empty flash on return, a Retry that does nothing, an added show still listed, or a failed section reading as "no results" instead of an error.

- [ ] **24. The error screen.** Temporarily add a `throw` in a render body.
  **Look for:** a **readable screen with a working retry**, not a white one. A throw inside `/s/<slug>` gives a message that names **reloading**.
  **Then remove the throws**, and check the log holds no personal data.

- [ ] **26. Read `DESIGN.md` against the app** — both widths, both light/dark. *(The source-checkable half was done 2026-11-07; what's left is the look.)*
  **Look for:** no claim the app contradicts, and no rule the app follows that the document leaves out.
  **Fails if:** a paragraph describes something not built, or a second red appears anywhere.

---

## Sitting C — Android emulator, light

```bash
npx expo run:android
```

- [ ] **11. The phone version of checks 4–10 and 20**, plus: **nothing is silent under a finger** — press and hold the tick row on Detail and the row changes *before* the mark does, then every card, row and chip. The three tab-bar labels are **not clipped** (the "y" descender is visible). The Library filter chip carries its **status dot**; the Detail chip row carries **none**.

- [ ] **12. Empty states.** An empty Library offers somewhere to go. "Clear filters" resets the search box and the count lens too. The guest-exit dialog's number matches the Library.

- [ ] **13. "Check for new shows".** Rows read `Season 1` / `Movie 1`; a tap in a row's right-edge padding ticks it; no row reads "· 0 episodes" beside an airing badge. **One Piece draws with no checkbox at all**, long titles truncate to one line, and **"Mark all" leaves One Piece alone**.
  **Fails if:** the count includes One Piece — it'd be added watched with an empty arc list.

- [ ] **14. The four onboarding screens** at full width, nothing clipped, no new margins.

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

- [ ] **28. A clean native build.** Its own sitting — nothing else here rebuilds the native project.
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
