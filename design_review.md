# design_review.md — the five-lens design review

**Temporary by design.** Five external design skills each read this file as it stands, the captures
in `.design-review/capture/`, and their own vendored skill text, then append one section holding a
take and its disagreement with the takes already here. When plan 27 has built, deferred or declined
every numbered item below, **this file and `.design-review/` are deleted** (plan 27 step 6) — and
not before: nothing is deleted while an item exists only here.

This file is tracked and visible in every `git status`, like `build_plan.md`. `.design-review/` is
gitignored.

---

## The lenses, pinned

Vendored 2026-10-20 from the exact commits below, so any take can be re-read later against the
bytes that produced it. Each lives at `.design-review/skills/<install name>/`, and the `name:` in
each `SKILL.md` frontmatter matches the folder it is filed under (verified, all five).

| Install name | Repo | Folder | Commit | Committed | Vendored |
|---|---|---|---|---|---|
| `frontend-design` | `anthropics/skills` | `skills/frontend-design` | `dbd4588f9e1033efb41dad4bef2f7947c8993d44` | 2026-10-09 | 2 files, 19 KB |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | `skills/react-best-practices` | `063bee94c3f4df8453406c830b0a7df0f2860278` | 2026-08-28 | 76 files, 225 KB |
| `design-taste-frontend` | `Leonxlnx/taste-skill` | `skills/taste-skill` | `63aba5f43b5056758b15bbe7d683da8c86a7a7ad` | 2026-10-19 | 26 files, 1.9 MB |
| `high-end-visual-design` | `Leonxlnx/taste-skill-classics` | `skills/soft-skill` | `5e08c9383dc4ad7fc0df70e1ac8cfa09ec356305` | 2026-10-19 | 2 files, 10 KB |
| `ui-ux-pro-max` | `nextlevelbuilder/ui-ux-pro-max-skill` | `.claude/skills/ui-ux-pro-max` | `56ea9cf174ed86786187daa9de0e6247cb0747e4` | 2026-10-15 | 42 files, 3.1 MB |

Every vendored file is byte-identical to the upstream blob size recorded in that commit's tree —
checked file by file, not sampled. No file is zero-byte.

**Three of the list's surprises, confirmed rather than recalled.** `high-end-visual-design` is no
longer in `Leonxlnx/taste-skill`; it resolved from `taste-skill-classics`' `soft-skill` folder and
carries `disable-model-invocation: true`, so it only ever runs when called by name.
`redesign-existing-projects` has no separate repo folder to fetch — `design-taste-frontend`'s own
`SKILL.md:470` carries the "Redesign, restyle or review of an existing page or app screen" route,
so it runs as that route and nothing asked for is lost. `ui-ux-pro-max` does ship
`data/stacks/react-native.csv` (14 KB) — the only React Native rule set among the five, which is
worth weighing when its take disagrees with the other four.

### Text only — nothing executable was vendored

43 of the 191 upstream files were deliberately **not** fetched: everything under each skill's
`scripts/` tree, plus `design-taste-frontend`'s three `assets/*.js`. That is `design-taste-frontend`'s
~250 KB of node (a CDP browser driver, an 81 KB `scripts/lib/probe.mjs`) and `ui-ux-pro-max`'s
~120 KB of Python with its test suite. Downloaded third-party code is untrusted input and the
browser pass in step 1 is our own Chrome invocation, already proven. The bulk fetch was in fact
refused as untrusted-code integration until the executable paths were filtered out, which is the
same conclusion arrived at from the other direction.

**Raised, not assumed — a lens will ask for a script that is not there.** `ui-ux-pro-max/SKILL.md`
references its `scripts/` 11 times and `design-taste-frontend/SKILL.md` 16 times, including a
`search.py` the latter treats as the normal way into its own catalogue. Step 2's sub-agents must be
told to work from the vendored text and the captures and to say so when a script-only route is
closed to them, rather than reporting nothing. If a vendored script is ever wanted, it is read in
full first and run only against the local build.

---

## What binds every lens

In both directions. A lens may argue against any of these — here, in writing, for the user to
settle — but may not quietly overturn one.

- **`DESIGN.md`** (repo root), the whole of it, including the **Track Sand sign-off**
  (`DESIGN.md:130` — the sanctioned fourth warm neutral in a Progress Meter's unfilled channel).
- **`.impeccable/critique/ignore.md`** — findings already settled and not to be re-raised.
- **The one trap worth naming in advance:** `DESIGN.md:309` bans any new surface that sums the
  seasons and movies halves into one number or one bar. A skill optimising for "one clear progress
  figure" will propose exactly that. The dual count is the product's one real idea and the thing it
  exists to enforce; a finding that asks for a single fraction is declined, with the reason, below.

### They are web-shaped and this app is not

Four of the five are built for landing pages, marketing sites and HTML/CSS/Tailwind — heroes,
Google Fonts, stock photography, a type scale for a page that scrolls once. This is React Native
Paper (Material 3) drawn on Android, iOS and web from one tree, where "pick a display face" means
shipping a font to three platforms and "add a gradient hero" means a native dependency. **A finding
that only makes sense for a marketing page is declined here with its reason**, not bent into an app
screen — so the next lens does not re-propose it.

---

## The output contract, identical for all five

Append one `## <install name>` section and nothing else. It holds:

1. A **verdict** — what this lens thinks of the app, in its own terms.
2. **Explicit agreement or disagreement with every take already in this file.** Silence about an
   earlier take is a failed contract, not consent.
3. **Numbered findings**, each anchored to a `file:line` or a named capture in
   `.design-review/capture/`. **Every finding is verified against the code before it is written
   down.** A take citing no file and no capture has produced nothing.
4. **The declines, with reasons** — web-shaped suggestions and anything the bindings above rule out.

Two standing limits on what this review may cost. It runs **before the check gate is emptied** so
one sitting covers both a fix and the check it invalidates; and it **triages rather than fixes
everything** — fix now only where a screen is already due a check, else defer to "What is still
owed" or decline. The gate is nineteen lines and plan 3 waits on it.

This review also does **not** finish plan 24: step 1's captures are the browser evidence Assessment
B owes and can be reused by it, but B is an `impeccable` deliverable with its own detector and
synthesis. The `security-review` is likewise still owed.

---

## The captures — plan 27 step 1, 2026-10-20

37 PNGs with a matching DOM dump each, in `.design-review/capture/`; **read its `README.md`
first** — it names every screen, the library behind them, and what the walk cost. Nine screens ×
two registers (390 phone, 1440 wide) × two themes, plus one labelled frame of the deployed site.

Captured from the **local working tree**, which is the only build that matches the code a lens
will be asked to anchor findings to. Driven by our own CDP client over headless Chrome; elements
located by measured DOM bounds, never by eyeballed coordinates; nothing from the vendored skills
executed. The guest account and its share link were deleted at the end, verified against the
server (`403 User from sub claim in JWT does not exist`), so **the captures cannot be re-taken
against this data** — a re-run builds a different library.

### Three things the capture pass noticed, as evidence and not as findings

Recorded here because each was reproduced against the running app while capturing, and because a
lens is likely to trip over the first two. They are **not** a take, carry no verdict, and none has
been fixed — step 3 decides whether they are already owned by plans 22/23/26.

1. **The Recommend tab reads "Recommended" while the route and sidebar read "For you."** One
   destination, two names. This is not cosmetic trivia: it sent the first capture run to the wrong
   tab four times over, because clicking "For you" hits the sidebar nav item, not the tab.
   Anchored to `recommend-foryou__*` and `app/(tabs)/recommend.tsx`.
2. **The segmented control is not exposed as tabs.** Both halves are `role="button"` with
   `aria-selected` absent, so a screen reader is told "button", not "tab 2 of 2, selected".
   Anchored to the DOM dumps beside any `recommend-*` frame.
3. **After the account is deleted, the client keeps a dead session token** in `localStorage` and
   the next load routes to `/onboarding/privacy` rather than the login screen — the gate trusts
   the stored token before the server rejects it. Reproduced immediately after the step-1 cleanup.

---

## Reconciliation

*Written in step 3, after all five takes — where they agree, where they contradict each other (each
contradiction stated as a decision for the user, never resolved silently), what plans 22, 23 and 26
or the impeccable critique already own, and what is left.*

---

## The takes

*Step 2 appends here: wave A (`frontend-design`, `vercel-react-best-practices`) into an empty file,
then wave B (`design-taste-frontend` with its redesign route, `ui-ux-pro-max`), then wave C
(`high-end-visual-design`) alone and last.*
