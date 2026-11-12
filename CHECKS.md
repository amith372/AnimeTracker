# CHECKS.md — the list to work through

**This is a readable view of `build_plan.md`'s check gate, not a second source of truth.** When a
check passes, tell Claude and it gets ticked **here and in `build_plan.md`** in the same sitting. If
the two ever disagree, `build_plan.md` is right — and it also holds the full text of every line,
including the reasoning this file compresses away.

**12 of 37 gate checks left.** Nothing of the region move starts until they are all ticked.

**Cleared, 25 of them:** 1–12, 20–27, 30, 31, 32, 34, 36. *(Rewritten 2026-11-12: the per-line
"Done" list moved out, since `build_plan.md` records each clearance with its date and its findings.
This file is now only what is left and how to run it.)*

---

# How to check, from now on

**Four rules, and the first two are new.**

**1. Claude does not start the emulator, Metro, or a native build on its own.** Ever, under any
phrasing of "go ahead" that is not about that specific thing. If a check needs a device, Claude says
so and waits. You start it:

```bash
emulator -avd Samsung_Galaxy_S21     # the only working AVD
npx expo run:android                 # or: npx expo start --dev-client
```

`Medium_Phone_API_36.1` is ARM and refuses to start; `Medium_S21`'s `config.ini` is unreadable.

**2. Never relaunch the app from the launcher icon.** That silently loads whatever bundle is
embedded in the APK — on 2026-11-10 it was three months old and cost an hour. Relaunch with the dev
URL pinned:

```bash
adb shell am start -a android.intent.action.VIEW \
  -d "animetracker://expo-development-client/?url=http%3A%2F%2F192.168.1.204%3A8081"
```

**3. Web checks run against a local dev server, never the deployed site.** `origin/master` is three
weeks and 117 commits behind your working tree, so the live site fails most of these for the wrong
reason — and sometimes cannot fail them at all, because the screen does not exist in that build.
Check **before** starting one, since one may already be up:

```bash
netstat -ano | grep ":8081"     # already listening? use it, don't start a second
npx expo start --web            # -> http://localhost:8081
```

**4. A layout claim is settled with measured bounds, not with eyes.** Two tools, and both print
numbers:

```bash
# Web — Playwright, added 2026-11-12. Writes a PNG and prints each label's box
# plus its nearest clipping ancestor, so "is it cut?" has an arithmetic answer.
node scripts/capture/shot.mjs --url http://localhost:8081 \
  --size 880x600 --guest --measure "Library,Discover,For you" --out shot.png

# Native — the view hierarchy, which is what check 11 was settled with.
MSYS_NO_PATHCONV=1 adb shell uiautomator dump /sdcard/ui.xml
MSYS_NO_PATHCONV=1 adb exec-out cat /sdcard/ui.xml > ui.xml
```

Two things worth knowing about `shot.mjs`: a fresh browser profile lands on the **privacy notice**,
not the login screen, so `--guest` clicks through both gates; and the bottom tab bar only exists
**below 900px wide** (`WEB_WIDE_BREAKPOINT`) — at or above it the sidebar replaces it.

**How to report:** say the number and "pass", or describe what you saw. Screenshots welcome —
Claude reads them, and compares against `.design-review/capture/` where a frame exists. **If a check
has several parts, say which parts you ran.** Three lines have been recorded as part-done rather
than ticked, and that is the system working.

---

# What is left

## One MyAnimeList sitting clears four lines at once

**Nothing here is blocked by a bug.** All four wait on one MAL sign-in on the emulator, deferred
2026-11-12 with no failure seen. If sign-in ever *fails* rather than going unrun, **that is check 28
failing**, and it blocks this whole group.

- [ ] **28. A clean native build.** **Three of four parts passed 2026-11-12** — `npm ci` (exit 0),
  `npx expo prebuild --clean` (exit 0, which is what deleted the stale bundle), and
  `npx expo run:android` (**BUILD SUCCESSFUL in 5m 18s**, APK installed, 1892 modules bundled, **no
  module failed to resolve** — so plan 22g's three deletions are proven clean).
  **What is left: sign in with MyAnimeList.** It is the one flow those removed packages were near,
  which is why the line cannot be ticked without it.

- [ ] **13. "Check for new shows".** Rows read `Season 1` / `Movie 1`; a tap in a row's right-edge
  padding ticks it; no row reads "· 0 episodes" beside an airing badge. **One Piece draws with no
  checkbox at all**, long titles truncate to one line, and **"Mark all" leaves One Piece alone**.
  **Fails if:** the count includes One Piece — it would be added watched with an empty arc list.
  *(Needs MAL: `SyncRepository.ts:25` returns 0 without a link, so the screen never draws.)*

- [ ] **14. The onboarding screens at full width** — nothing clipped, no margin that was not there
  before. **Three of five passed 2026-11-12:** `login`, `privacy`, `account`.
  **Left: `import` and `new-shows`**, neither reachable without MAL — `app/(tabs)/index.tsx:345`
  routes a non-MAL account straight past `import`, and `new-shows` is only pushed from the "Check
  for new shows" result.
  *(The line said "four screens" and there are five. Corrected 2026-11-12 to name them: a count
  cannot say which screen it is short of.)*

- [ ] **16, 17, 18 — and these three need a *fresh* MAL account**, not just a linked one.
  - **16. Import** runs behind a progress bar to a populated Library; no checklist; the banner names
    a real number; a relaunch does **not** re-import.
  - **17. The review screen.** Settle a show two different ways; search narrows the list but **not
    the counter**; a relaunch holds every settlement. **One Piece** still reads "Tracked by story
    arc" and still does not tick.
  - **18. Nothing gets overwritten.** A won't-watch, a manual status and a like all survive "Check
    for new shows", and nothing anywhere offers to **replace** your library.

## Emulator, no MAL needed

- [ ] **15. Dark mode: Library → Series Detail → Discover → For you, in both appearances.**
  ```bash
  adb shell cmd uimode night yes      # then reload Metro
  adb shell cmd uimode night no       # to switch back
  ```
  **In dark:** the **native header bar is themed** (no white bar over the dark page); the Discover
  hero is **not the brightest thing on screen** and its search field is legible; an open dialog's
  scrim is **warm, not violet-grey**; depth reads as **three levels** — page, then a card, then a
  dialog — with **no lighter halo** around any card.
  **Then switch to light:** nothing may have changed **except three known pixels** — the header's
  text ink, For you's selected segment, and a dialog's scrim.
  **Fails if:** you find any *other* light-mode change. That is a failed step, not a tweak.
  **Worth knowing:** `prebuild` warns that `app.json`'s `userInterfaceStyle: automatic` wants
  `expo-system-ui`, which has never been a dependency here. Not a regression — the generated theme
  parent is `Theme.AppCompat.DayNight.NoActionBar` and follows system night mode on its own.
  **This is the line still holding `prd/10-the-second-register.md` open.**

## Browser only

- [ ] **29. "Mark all" is one transaction.** Series Detail → **Mark all** on a part-way show with at
  least one film. Then reconcile → **Watched everything** on another. Each reports a count matching
  what was outstanding and leaves every row ticked. Then the same on **One Piece** — open it
  afterwards and **every arc checkbox must be ticked**, not just the entry.
  **Fails if:** a missing-function error, a count that disagrees, or One Piece reading watched with
  empty arcs.
  **Caveat:** the reconcile queue was drained for check 31, so its second half may have nothing to
  act on. If `/reconcile` is empty, say so and it gets recorded as blocked rather than hunted for.

- [ ] **33. What the owner's screens say.** Both widths, both appearances.
  - **Recommended at phone width**, unfiltered: a **complete result card in the first viewport**, no
    scrolling. One **Filters** button reaching all four controls — genre, sort, type, length — and
    its badge counting only filters that **narrow**: setting a **sort** must never move it.
  - **The Library header**: a rollup like "48 series · 112/180 seasons, 24/40 movies watched", whose
    **figures match your `/s/<slug>` subheading exactly**. The nouns differ on purpose ("48 series"
    vs "18 shows") — only the figures must agree.
  - **Library → Part-way through**: one sentence beside the Count row explaining why a show carries
    two numbers, present the moment the row is, on phone **and** browser, **with nothing to hover**.
  **Fails if:** a first viewport needing a scroll; a badge that counts the sort; a header figure
  differing from the share page's; a TV-only library reading "0/0 movies"; an empty library drawing
  a count line above its onboarding card; or that sentence appearing only on hover.
  *(Playwright can measure the badge, the rollup and the first viewport — ask.)*

- [ ] **19. The model's error path.** Set `GROQ_API_KEY=invalid`, redeploy both model functions
  (`--use-api --yes`). "For you" must show **the function's own sentence with its HTTP status**, not
  a generic error. **Restore the real key afterwards.** Also: with a library too small to profile,
  the "Describe your taste above" notice is **gone**, and no text anywhere says "deterministic
  ranking". *(Live-project writes are yours, so this is a joint sitting.)*

## Deployed site — and it needs a push first

- [ ] **35. The whole password reset, end to end.** On the **deployed** web app: "Forgot your
  password?" → follow the email link → set a new password → **log in with it on the phone**. Then
  three failure paths: **open the same link twice** (reads as "ask for a new one", button reaches
  the account screen); **edit one character of the token** (same dead-link screen, never white); and
  confirm you are **signed out** afterwards.
  **Fails if:** a white screen, a link landing on the login gate, a password that does not take, or
  a session left signed in.
  **Blocked until you push.** The deploy is 117 commits behind, and one web target for every
  platform is `prd/11` D2's whole claim — this is the only line that tests it. Claude will not push
  without being asked.
  **When 35 is ticked, `prd/11-forgot-password.md` is deleted** — and the same edit turns
  `CLAUDE.md` §1's citation of it into the commits that built it.

## Last, and treat it as a stop

- [ ] **37. The cache paints and never crosses accounts.**
  **Part one:** sign in, let the Library paint, then **force-close and reopen** — the Library is on
  screen **immediately** and refreshes underneath, no spinner first. Reload the web app with the
  network throttled — content first.
  **Part two, the one that matters:** **sign out and sign in as a different account** (a guest will
  do), watching the whole way in. **No trace of the first account's library or share link, at any
  moment.** Open the share dialog on the second account — it must *fetch*, not show something
  already there. Both widths.
  **If you see any flash of the first account's data — stop everything and say so.** That is the one
  failure on this list that means reverting code, not fixing it.

---

# Not part of the gate, but still owed

These do not block the region move. Clear them whenever. **I is the one that matters** — it is all
that stands between plan 36 and being closed.

- [ ] **I.** Deploy first: `npx supabase functions deploy taste-candidates --use-api --yes`. Then
  open **For you**, refresh once with the Metro console visible, and **tell Claude both
  `[plan36 probe]` lines' numbers**. The first refresh is slower by design. Fails if the list got
  shorter or `ungroupableGenerated` is above zero.
- [ ] **A.** Refresh "For you" once, then in the SQL editor:
  `select count(*) from api_cache where key like 'resolve:%'` — must be **non-zero**.
- [ ] **B.** Open Discover with the Network tab open; then
  `select key from api_cache where key like 'browse:%' order by key` — **three rows** after one visit.
- [ ] **C.** `bash scripts/region-cutover/wizard.sh`, answer **n** — must print "19 stages", show
  the gate, and exit saying nothing was touched. *(Mostly done 2026-11-10; just confirm "19 stages".)*
- [ ] **D.** Read `GLOSSARY.md` term by term against `SPECS.md`'s data model — every status name
  appears exactly once, nothing contradicts. *(Claude can do the reading half — ask.)*
- [ ] **E.** `npx jest && npx tsc --noEmit`, then read `__tests__/consentGate.test.ts`'s names
  against `prd/18`'s table. *(Claude can do the reading half — ask.)*
- [ ] **F.** In a **private window**: the app opens on the privacy notice *before* any account
  exists. Accept → login. Sign in, then Account → "What this app stores" says you accepted. Sign out
  and back in — **the stored date must not move**. Then a share link in another private window: no
  notice, no gate. Then the emulator, fresh install, once through "Continue without an account".
  *(Its first clause was seen incidentally on 2026-11-12 — a fresh Playwright profile landed on the
  privacy notice — but that is one clause of six, and the line stays open.)*
- [ ] **G.** `npx jest && npx tsc --noEmit`, then read `__tests__/meterAnnouncement.test.ts`'s first
  21 names against `prd/19`'s tables. *(Claude can do the reading half — ask.)*
- [ ] **H. Needs TalkBack.** On the emulator with TalkBack on, swipe to a part-way "Currently
  watching" show: it reads **title, status, progress**, in that order, **once**. Same in the grid.
  Same on Reconcile. Then a finished show and a "Watched (forgot details)" one — **neither
  announcement may have changed**. TalkBack off: nothing visible has moved.

---

# What to do after all of this

**1. Confirm your Supabase plan allows two active projects at once.** You need the old one alive as
your only rollback.

**2. Run the region wizard** and answer **yes** at stage 1 this time:
```bash
bash scripts/region-cutover/wizard.sh
```
19 stages. It walks you through each one and checks after each.

**3. Set aside one evening with your phone or emulator to hand** — stage 17 re-links MyAnimeList,
and sign-in may be down between two stages.

**4. Bail at stage 6 if the speed test disappoints.** It probes the new project before any data
moves. Under ~120ms and you carry on; unchanged and you stop, having lost nothing.

**5. Three stages cannot be undone by git:** stage 5 creates the project, stage 14 writes your
library into it, stage 16 repoints the app. Everything else is reads and checks, and the old project
stays untouched the whole way.

**Separately, whenever you like:** send the MAL §4(b) notice
([docs/research/mal-4b-notice.md](docs/research/mal-4b-notice.md)). It does not block anything, and
it is not waiting on the gate.
