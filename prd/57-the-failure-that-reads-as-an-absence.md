# prd/57 — The failure that reads as an absence

Round thirty-eight, 2026-11-23. The round's **other** candidate — the props react-native-web drops —
was written in a parallel session at the same time, on the user's instruction, and is
`prd/56-the-props-that-stop-at-the-allowlist.md` / plan 70. So this PRD put nothing up for a choice
and brought nothing in. **It was drafted as `prd/56`/plan 70 and renumbered on landing**, the other
sitting having committed those numbers first; nothing else about it changed.

**Inherited entry, as round thirty-seven left it:** "A failed entry-preview fetch is
indistinguishable from 'MAL has no summary'. `EntryImageRepository.ts`:21-31 catches everything and
returns `{ imageUrl: null, synopsis: null }` — which is also exactly what a successful fetch of a
season MAL has no synopsis for returns — and `EntryImageDialog.tsx`:78 renders that as 'No summary
available for this one.', a sentence whose own comment says it means a genuine absence. So a 401, a
429, a timeout and a dead MAL link all present as a confident fact about the show. Same family as
plan 64, and `prd/55` finding 6 holds the reading. Narrow, client-visible, two files, no migration.
**It needs wording the user signs off on**, which is why plan 69 was not allowed to fix it in
passing."

**The entry is right about the mechanism and wrong about the size, in both directions.** It is
**two** repositories, not one — `getSynopsis` is the same swallow with the same consequence at three
more render sites — so "two files" is false. And one of the four failures it names, **a dead MAL
link, is not a failure mode on this path at all**: `mal-anime-detail` is a public, client-id
endpoint that never sees a user token. The wording half is the one thing it got exactly right, and
it is q2.

---

## What was verified in the sitting

### 1. The mechanism is exactly as the entry describes it

`src/repositories/EntryImageRepository.ts`:21-31 wraps the whole body in `try`, and `:28-29` returns
`{ imageUrl: null, synopsis: null }` for **everything** that can throw. The dialog consumes that at
`src/components/EntryImageDialog.tsx`:35 through a bare `.then()` — safe precisely because the
repository cannot reject (`prd/55` finding 6) — and renders it as:

- `:71` `CoverImage url={null}`, which per `CoverImage.tsx`'s own prop doc "draws the placeholder
  ground and nothing else": a 200×280 rectangle of the warm `coverPlaceholder` token, and
- `:78` the sentence **"No summary available for this one."**, whose comment at `:76-77` says "MAL
  has no synopsis at all for plenty of individual seasons — saying so beats an unexplained empty gap
  under the cover."

So the comment states the meaning the code cannot guarantee. The user is told a fact about the show
when what happened was a failed request.

### 2. There are TWO repositories doing this, and the entry named one — FIVE render sites in all

`src/repositories/SynopsisRepository.ts`:21-29 is the same shape: `try`, and `:26-28` returns `null`
for everything. It has two callers where `getEntryPreview` has one. The full inventory, read rather
than assumed:

| Site | What a failed fetch shows | Is a false claim made? |
|---|---|---|
| `EntryImageDialog.tsx`:71 | empty 200×280 cover ground | no — but see `:78` |
| `EntryImageDialog.tsx`:78 | "No summary available for this one." | **yes** |
| `app/series/preview.tsx`:217 (wide register) | "No summary available." | **yes** |
| `app/series/preview.tsx`:328 (phone register) | "No summary available." | **yes** |
| `app/series/preview.tsx`:91 | the blurb section returns `null` — no section at all | no sentence; a wrong impression |
| `app/series/[id].tsx`:382 | `synopsisBlock` is falsy — no block at all | no sentence; a wrong impression |

Two populations, and the difference decides q1: **three sites print a false sentence**, and **two
silently omit a section the show actually has**, which makes no statement but leaves the user
believing there is no summary. `[id].tsx`:131's own comment says the omission is deliberate ("A null
result renders nothing at all — a missing summary is not worth an empty box") — correct for a
genuine absence, and it is the same `null` either way.

### 3. What can actually fail here, measured — and the entry's "dead MAL link" is NOT one of them

`supabase/functions/mal-anime-detail/index.ts` calls `malGetPublic`, the **client-id** half of the
proxy (`_shared/malProxy.ts`:31-38). It never reads `mal_accounts` and never sees a user token, so a
revoked or expired MAL link cannot produce a failure on this path. What can:

- **The device is offline / Supabase unreachable.** The one class the user can act on.
- **Any MAL failure at all**, which the function flattens: `index.ts`:19-20's catch-all returns
  **500** with `mal-anime-detail failed: <developer text>` for a 401 (meaning `MAL_CLIENT_ID` is
  wrong or revoked — guardrail #5's case, nobody's fault but ours), a 429, a 404, the 20 s timeout
  (`malProxy.ts`:12-22) and a JSON parse failure alike.
- **A stale Supabase session.** `verify_jwt` defaults to true and only `mal-oauth-callback` opts out
  (`supabase/config.toml`), so an expired token is refused at the gateway before the function runs.

**The consequence for the design, and it is a limit rather than a gap:** 500 is the one status
`isUserFacingEdgeStatus` excludes by design, so `edgeFunctions.ts`:36 throws a plain `Error` carrying
developer text, and a gateway 401's body "doesn't use our body shape at all"
(`errorMessage.ts`:113-115), so no detail is unwrapped there either. **The client can therefore name
exactly one failure class — offline — and must word every other one generically.** That is
`userFacingMessage`'s existing behaviour and it is enough here: the defect is "a failure is reported
as a fact about the show", not "a failure is reported imprecisely". Classifying MAL's statuses would
mean touching the Edge Function and a **deploy**, and it is out (Scope).

### 4. The repo has already decided this class of question — three times, in writing

- **`src/components/LoadFailure.tsx`'s header** is the whole argument: a failed read "left the
  library as an empty array, so the Library rendered 'Nothing here yet', Series Detail rendered 'Not
  found', and Catch up rendered 'you're all caught up!' — three different screens telling the user
  their data was gone when the real answer was 'the network dropped'… so it needs one honest,
  retryable state rather than three cheerful lies." The five sites in finding 2 are the same lie at a
  smaller scale, and that header also states the intended shape app-wide: "message + a contained
  Retry button… so a failure reads the same wherever the user hits one."
- **`__tests__/writeFailuresReported.test.ts`'s header** states the contract these two files break:
  "Repositories re-throw by contract… the screen is where a failure either becomes words or becomes
  nothing." It also says "`src/` holds no bare swallow today", which is **true of its own regex and
  false of the English**: `SWALLOW` matches a discarded `.catch(…)`, of which `src/` has none, while
  `src/` holds **ten** `catch {` blocks — `EntryImageRepository.ts`:28 and `SynopsisRepository.ts`:26
  among them. Recorded so the next reader does not take that sentence as clearance.
- **`src/repositories/GeneratedCandidateRepository.ts` already draws this exact distinction on
  purpose**: `NOTICE_NO_MATCHES` for "we asked and there was nothing" against `NOTICE_UNAVAILABLE`
  for "it didn't happen" (`:174`, `:197-201`), with its catch's comment arguing that the *specific*
  reason is deliberately not surfaced because it "is either not actionable or not theirs to act on,
  and a one-line notice is what the PRD asks for." **That is this plan's shape, pre-decided in a
  neighbouring file**, and it is the authority for finding 3's limit.

### 5. Guardrail #5 is cited by the swallow that half-breaks it

`SynopsisRepository.ts`:27's comment reads "Fail gracefully — a missing summary is never worth
crashing over (CLAUDE.md guardrail #5)." Guardrail #5 is two clauses: "Handle errors, empty
responses, and expired tokens without crashing; **surface a retry**." The swallow satisfies the first
and drops the second — at five sites, none of which offers a retry of any kind. So the fix is
required by the guardrail the code quotes in its own defence, which is a better authority than a
preference.

### 6. The wording convention is settled; only the fallback is a choice

`userFacingMessage(e, fallback)` is called at **36 sites** across `app/` and `src/`, and
`errorMessage.ts`:85-88 says what the fallback is for: "it should name the action that failed in the
app's own language… the point is that the user never sees the backend's wording." Offline is handled
inside it and already produces an actionable sentence ("Can't reach the server. Check your connection
and try again."), so **the only new text this plan invents is the fallback** — q2. The closest
existing analogue is `TasteProfileCard.tsx`:46, a card that replaces its own content with
`userFacingMessage(e, 'Couldn’t describe your taste just now.')`.

### 7. The retry affordance has two established forms, and one of them is a dialog

- **A contained "Try again" button**: `LoadFailure.tsx`:41-44 and `ErrorBoundary.tsx`:121 — both
  whole-screen states.
- **The words "Try again." inside the sentence, with no control**: `ShareListDialog.tsx`:91, :104 and
  :118 — a Paper `Dialog`, three times — plus `app/(tabs)/index.tsx`:274 and
  `app/onboarding/import.tsx`:132.

So the dialog precedent is the sentence form. **But in `ShareListDialog` the control that failed is
still on screen to press again, and in `EntryImageDialog` it is not** — the retry gesture is "dismiss
and tap the title again", which the sentence would be asking for without saying so. That asymmetry is
q3, and it is a real decision rather than a style preference.

`LoadFailure` itself is **not** reusable here: its container is `flex: 1` with `padding: spacing.xl`
and a 40px icon, built for a whole screen, against a `Dialog.ScrollArea` capped at `maxHeight: 460`.

### 8. The interaction with plan 69 — signed, unbuilt, and it changes this plan's shape

Plan 69 (`prd/55`, signed 2026-11-23) rewrites this dialog's three state variables into **one
nullable object carrying its own `malId`**, and adds `src/domain/entryPreview.ts`'s
`previewFor(held, entry): EntryPreview | null`, where `null` drives the spinner. Two consequences:

- **This plan must be built after plan 69, and must not re-open it.** Same file, and plan 69 changes
  the state shape this plan adds a third outcome to. Same rule as plan 64 behind plan 63.
- **Plan 69's sign-off finding 2 — "re-opening entry A is ready by construction, so there is no state
  in which the component could decide to re-fetch" — is right for a success and WRONG for a
  failure.** A failure stored under the entry's `malId` would satisfy the identity check, so
  re-opening that entry would re-serve the stored failure without ever retrying: **permanent for the
  life of the mounted screen.** Today's code accidentally avoids this by clearing state on every open.
  Any design here must either keep a failed result out of the "ready" answer or give the user a
  control that clears it — which is most of why q3 is not cosmetic.

### 9. `preview.tsx` already holds the boolean this defect defeats

`preview.tsx`:63-66 holds `synopsisLoaded` beside `synopsis`, with a comment: "Distinct from
`synopsis != null` because 'loaded, and MAL has no summary for this one' is a real state." It is set
`true` at `:80` on the `.then`, which `getSynopsis` reaches on failure too — so the one distinction
the boolean exists to make is the one it cannot make. No new state is needed there; the repository's
contract is what is wrong.

### 10. The verification route is a source-text test, and plan 68's two findings apply directly

`__tests__/` imports `@/components` **zero** times, there is no `@testing-library/react-native`, and
no test calls `render(` (`prd/55` finding 9, re-checked). So the proof is a scan, and plan 68's build
finding governs it: **strip comments before asserting**, because each of these sites will carry a
comment naming the old sentence, and an absence claim over raw source is really "nobody wrote this
word down". The CRLF half applies too — **`app/series/[id].tsx` is CRLF on disk** while
`SynopsisRepository.ts`, `EntryImageRepository.ts`, `EntryImageDialog.tsx` and `preview.tsx` are LF
(measured), so a per-line `/\/\/.*$/` strips nothing from the one file that most needs it.

**And a smaller one: `__tests__/` already holds two different `stripComments`** —
`announcedControls.test.ts`:62-64 (whole-string, CRLF-safe, strips trailing comments too) and
`consentBeforeSignup.test.ts`:23 (per-line, leading comments only). A third variant is drift; the
step copies the former and says it is doing so.

### 11. Changing the repositories' contract makes an existing test the net for the two `app/` sites

Once `getSynopsis` rejects, `[id].tsx`:137 and `preview.tsx`:77 must handle it, and
`writeFailuresReported.test.ts` already fails the build if either does so with a bare
`.catch(() => {})`. **Its limits, so nobody relies on more than it gives:** the scan is per-line, so a
swallow split across lines is invisible to it, and its scope is `app/` only — `EntryImageDialog.tsx`
lives in `src/components/` and is covered by nothing.

---

## Problem

Two repositories convert every failure into the same value a successful-but-empty fetch returns, and
five render sites read that value as a fact about the show. Three of them say "No summary available"
about a request that failed; two silently omit a section the show actually has. Nothing anywhere
offers a retry, which is the second half of the guardrail one of the two swallows cites in its own
comment.

The failure is not rare or exotic: with no offline support (deliberate — `CLAUDE.md`), an unreachable
network is the most common failure this app has, and `LoadFailure`'s header already says so, in those
words, about the library query. This is the same defect in the one data path that never got the
treatment.

## Success criteria

1. A failed preview/synopsis fetch is **never** rendered as "No summary available" (either wording),
   at any of the three sentence sites.
2. A genuinely empty result — a fetch that resolved with no synopsis — still reaches that sentence.
   The distinction is the whole plan; neither half may be collapsed into the other.
3. A failed fetch produces a sentence that names what failed in the app's own language, via
   `userFacingMessage` with a fallback (finding 6), so an offline device gets the actionable sentence
   for free.
4. Each failure state offers a retry, in the form q3 picks — guardrail #5's second clause.
5. A retry that succeeds replaces the failure with the content, and a stored failure is **never**
   re-served on a later open as though it were an answer (finding 8).
6. Neither repository still returns a success-shaped value for a failure; both re-throw, matching the
   contract `writeFailuresReported.test.ts`'s header states (finding 4).
7. `npx tsc --noEmit` clean, `npx jest` green, with a test that fails if any of the three sentence
   sites can reach its absence wording from a failure — comment-stripped and CRLF-safe (finding 10).
8. No MAL request pattern changes: no new endpoint, no `fields` change, therefore no cache version
   bump (`CLAUDE.md` Conventions).

## Scope

**In:**

- `src/repositories/EntryImageRepository.ts` and `src/repositories/SynopsisRepository.ts` — the two
  swallows and their headers.
- `src/components/EntryImageDialog.tsx` — a third outcome beside plan 69's state object.
- `app/series/preview.tsx` and `app/series/[id].tsx` — their `getSynopsis` call sites, and the render
  sites q1 admits.
- One new test under `__tests__/`, plus whatever small home the failure wording needs.

**Out, explicitly:**

- **Classifying MAL's failures** — naming a 429, a 404, a revoked `MAL_CLIENT_ID` separately. That
  needs `mal-anime-detail` to word its own sentence at a deliberate non-500 status (plan 64's shape)
  and therefore a **deploy**, which is the user's act. Finding 3 is the argument that this plan does
  not need it; `GeneratedCandidateRepository`'s catch comment is the precedent that says so.
- **`supabase/functions/` in any form.** No function edit, no deploy, no migration.
- **`src/repositories/apiCache.ts`.** The swallowed write-back at `:69-75` is deliberate and
  argued-for in its own comment (an `anon` reader must keep working on an unwarmed cache), and the
  ignored `error` on the cache *read* at `:55` is what makes a cache failure degrade into a fetch
  rather than into a failure. Neither is this defect.
- **The other eight `catch {` sites in `src/`** (finding 4) — `queryPersister.ts` ×3,
  `deviceConsent.ts`, `GeneratedCandidateRepository.ts` ×2, `edgeFunctions.ts`. Each has its own
  argument and none of them tells a user a fact about a show. Not a general audit.
- **Plan 69's subject.** The stale-paint defect and `previewFor`'s existence are that plan's; this one
  adds an outcome to the shape plan 69 lands and re-opens nothing in it.
- **`CoverImage`**, its `cachePolicy` (declined 2026-11-10) and the placeholder ground.
- **`LoadFailure` itself.** Not widened, not restyled, not reused here (finding 7).
- **The spinner's placement and the 220px `imageBox`** — settled as unchanged by plan 69's q3.

## Constraints

- **Build after plan 69** (finding 8). This plan's dialog step is written against plan 69's
  post-state: one state object, `previewFor`, `cancelled` kept for unmount only.
- **No component-rendering tests, and none proposed** (finding 10). Behavioural proof has to live in a
  pure function or be accepted as a source scan.
- **`EntryImageDialog.tsx`:49-54's separately guarded children stay separately guarded** — Paper
  clones children to inject a style, and wrapping them in a fragment re-introduces a console error
  already paid for once.
- **Both absence sentences stay reachable** (criterion 2). They are the right answer to a real case.
- **No new MAL request and no second round trip.** A retry re-issues the same cached call; nothing
  else.
- **`__tests__/writeFailuresReported.test.ts` must stay green without being edited.** If a step wants
  a swallow in `app/`, that is an allowlist entry, and its header says an allowlist entry has to be
  argued for first — i.e. it is a question, not a step.

## Edge cases

- **A resolved fetch with a cover but no synopsis.** The common genuine case: cover draws, absence
  sentence shows. Unchanged.
- **A resolved fetch with a synopsis but no cover art.** Rare but real (`main_picture` absent): the
  placeholder ground draws and the summary shows. Must not read as a failure — so the failure state
  cannot be inferred from `imageUrl === null`.
- **A failure, then a successful retry, then re-opening the same entry.** The success must be what is
  held; nothing may resurrect the failure (criterion 5).
- **A failure, dismissed without retrying, then the same entry re-opened.** Must re-attempt rather
  than re-serve the stored failure (finding 8).
- **Dismissing mid-flight, then opening a different entry.** Plan 69's `cancelled` flag and identity
  check cover it; a late *rejection* must not write a failure against the entry now on screen.
- **A failure on the Detail screen's synopsis block**, where there is no block at all today. Whether
  anything appears is q1.
- **The share page (`app/s/[slug].tsx`).** Reads no synopsis and calls neither repository — checked, so
  no `anon`-reader case exists here.
- **A guest account.** Both endpoints are public; a guest hits the same path and the same wording. No
  gating anywhere in this plan.

## Open questions

### q1. How many of the five sites does this plan fix?

- **(a) All five — RECOMMENDED.** The two silent omissions are the same wrong belief without the
  sentence, and `LoadFailure`'s header is the repo already deciding this ("three cheerful lies").
  Cost: two extra render branches on two screens, and a visible line where there is nothing today.
- (b) The three sentence sites only; the two sections stay absent on failure, deliberately and with a
  comment saying so. Cheaper, and defensible on a real distinction — an omitted section makes no false
  *claim*. The honest objection: a user who sees no summary concludes there is none, which is the
  belief criterion 1 exists to prevent.
- (c) `EntryImageRepository` + `EntryImageDialog` only — the inherited entry's boundary, drawn before
  the twin was found. Rejected as stated: it would leave two neighbouring repositories with opposite
  contracts, and leave `getSynopsis`'s three sites saying the thing this plan calls a defect.

### q2. What does a failed fetch say? (The fallback. Offline keeps `userFacingMessage`'s own sentence.)

- **(a) "Couldn't load this summary just now." — RECOMMENDED.** Names the action in the app's own
  language per `errorMessage.ts`:85-88, and is the same construction as `TasteProfileCard.tsx`:46's
  "Couldn’t describe your taste just now."
- (b) "Couldn't load this one just now." — covers the cover art as well as the summary, both of which
  the dialog shows. Vaguer about what failed.
- (c) "Couldn't load the summary. Try again." — folds the retry into the sentence (`ShareListDialog`'s
  form), which only works if q3 answers (b).

**Note, so no step claims a convention that does not exist:** the apostrophe is genuinely mixed in
this repo — 9 strings with a curly `’`, 11 with a straight `'`, and 9 written "Could not". Pick one
for the new strings; do not cite a convention.

### q3. What is the retry? (finding 7, and it is also finding 8's answer)

- **(a) A compact in-place "Try again" — RECOMMENDED.** A muted sentence plus a Paper text button
  inside the failed region, re-issuing the fetch for the entry on screen. It is `LoadFailure`'s stated
  app-wide shape at dialog scale, it satisfies guardrail #5 literally, and it is the control that
  clears a stored failure, which finding 8 says something must.
- (b) The sentence ends "Try again." with no control, matching `ShareListDialog` ×3. Cheapest, and the
  dialog precedent — but the thing to press is not on screen (finding 7), so the design must then
  guarantee that re-opening re-attempts.
- (c) A new shared `src/components/InlineLoadFailure.tsx` carrying (a)'s shape once for every site q1
  admits. Right if q1 is (a) and the sites look alike; premature if q1 is (b).

### q4. Do the two absence wordings unify?

Today: "No summary available." (`preview.tsx` ×2) and "No summary available for this one."
(`EntryImageDialog.tsx`). One fact, two sentences, and this plan touches all three lines anyway.
**RECOMMENDED: unify to one string, defined once where the test can pin it** — the same move plan 58
made for the two Remove sentences, which `writeFailuresReported.test.ts`:117-128 now holds. Declining
is reasonable (the dialog is about one season, the preview about a whole show, and "for this one"
carries that) — but then the divergence gets a comment saying it is deliberate.

### q5 — settled by verification, recorded so it is not re-asked

**The repositories re-throw rather than returning a discriminated union.** `writeFailuresReported`'s
header states the contract ("repositories re-throw by contract… the screen is where a failure either
becomes words or becomes nothing"), `userFacingMessage` is built to be called in a screen's `catch`,
and `getEntryPreview` has exactly one caller while `getSynopsis` has two, so the change is contained.
A `{ ok: false }` union would make three call sites destructure a shape nothing else in the repo uses.

### q6 — settled by verification

**The check is run with the network off**, which is the only failure a user can manufacture without
the dashboard: open a season's title popup offline and read what it says. Check T already uses exactly
this manoeuvre for the same reason, and plan 64's `MAL_CLIENT_ID` trick is unavailable here without a
deploy (Scope). The failing observation is the words "No summary available" where "Can't reach the
server" belongs.

---

## Steps (provisional until sign-off)

1. **Both repositories stop swallowing** — `getEntryPreview` and `getSynopsis` re-throw, with headers
   saying what the old `null` cost and that guardrail #5's second clause is the authority (finding 5).
   Nothing else in either file changes.
2. **`EntryImageDialog.tsx`** — a third outcome beside plan 69's held object, the q2 sentence through
   `userFacingMessage`, the q3 retry, and a stored failure that cannot be re-served as an answer
   (finding 8). Written against plan 69's post-state.
3. **The `getSynopsis` call sites** — `[id].tsx`:137 and `preview.tsx`:77 gain a real handler, and the
   render sites q1 admits gain their failure branch. No bare `.catch` anywhere in `app/` (finding 11).
4. **One test** — the three sentence sites cannot reach their absence wording from a failure, both
   repositories re-throw, and the q2/q4 strings are pinned. Comment-stripped with
   `announcedControls.test.ts`'s whole-string helper, copied deliberately rather than invented
   (finding 10).
5. **The user's check** (q6), written into the message and the commit.

---

## SIGNED OFF 2026-11-23 — **all four asked came back as recommended, and the re-read then did four things to them: it turned q3 from (a) into (c), FALSIFIED q6's settled check outright, found that this plan's Scope was missing two files, and found a web DOM hazard that decides where the retry control may sit. Six steps, no migration, no deploy, built AFTER plan 69**

**Asked:** q1 (how many sites), q2 (the wording), q3 (the retry), q4 (unify the absence string) — all four
as recommended. **Settled by verification before asking:** q5 (re-throw, not a union) and q6 (the
check) — and **q6 did not survive the re-read.**

### 1. q1(a) read with q3(a) makes the answer q3(c) — one shared component, because there are FOUR contexts

q3(a) chose the shape (a muted sentence plus a contained "Try again"); q1(a) put it at every site. The
sites group into four distinct contexts, not five:

| Context | Code sites |
|---|---|
| `EntryImageDialog`'s scroll area | `EntryImageDialog.tsx`:68-80 |
| `preview.tsx`'s own summary dialog | `:217` and `:328` — the two layout registers |
| `preview.tsx`'s hero blurb | `SummaryBlurb()`, drawn on the banner *and* the wide hero |
| `[id].tsx`'s synopsis block | `synopsisBlock`, drawn at `:544` (web) and `:700` (phone) |

Four hand-written copies of one state is the thing `LoadFailure`'s own header objects to ("so a failure
reads the same wherever the user hits one"). So **q3's option (c) is what gets built** — a new
`src/components/InlineLoadFailure.tsx` — and (a) is what it contains. q3(c)'s condition ("right if q1 is
(a) and the sites look alike") is met on the first half and **qualified on the second**, which is
finding 2.

### 2. The sites do NOT all look alike: one of them is on a gradient, and the fix is a prop the repo already invented

`preview.tsx`:412 styles the blurb `color: colors.heroMutedText` — it sits on the gradient hero banner
where the surrounding text is `#fff` (`:405`, `:416`). A shared component hard-coding `textMuted` would
be close to invisible there. **The precedent is exact and it is `CoverImage`**, whose header says the
ground "is the warm `coverPlaceholder` token, **except on the gradient hero banners, which tint their
own** … and pass `placeholder`". So `InlineLoadFailure` takes an optional colour override for that one
caller, documented the same way, and the other three pass nothing.

### 3. `button` IS in react-native-web's role→element map, so two of the five sites are real `<button>`s on web — and that decides where the retry may sit

`node_modules/react-native-web/dist/modules/AccessibilityUtil/propsToAccessibilityComponent.js`:14 maps
`button: 'button'`. Both `preview.tsx`'s `SummaryBlurb` (`:94`) and `[id].tsx`'s synopsis block (`:386`,
plan 68's own edit, landed today) are `Pressable accessibilityRole="button"`, so **each renders an actual
`<button>` element on web.** A Paper `Button` placed inside either would be `<button>` inside `<button>`
— the one nesting React actually forbids.

**So the failure line REPLACES the control at both sites; it is never rendered inside it.** Round
thirty-seven's clearance of this hazard does not cover this case, **and does not contradict it
either**: what it cleared is "button-inside-button only, so the hazard does not reach a Pressable
**whose subtree holds no `<button>`**" — and a Paper `Button` is one. Its own proviso is the thing
being honoured here. The checkbox sites it was written about stay clear, because `checkbox` is
**absent** from that map (the Pressable stays a `div`) where `button` is **present**. Same file,
opposite answer, and this is the first time in the repo the hazard actually bites.

### 4. Scope correction — this plan touches TWO files the Scope section does not list

A third outcome cannot live in plan 69's shape as plan 69 lands it: `previewFor(held, entry)` returns
`EntryPreview | null`, and `null` already means "show the spinner". So **`src/domain/entryPreview.ts` and
`__tests__/entryPreview.test.ts` are in scope**, and `previewFor` widens to a three-way result —
loaded / failed / nothing-for-this-entry. The alternative (a second state holding the failure beside the
held preview) re-creates the two-parallel-states shape plan 69 exists to collapse, and would hit plan
69's own finding 5 (the identity must be the *requested* id) twice over.

**Plan 69 is not re-signed and not re-opened.** It lands as signed; this plan widens what it landed and
says so in the commit. The ordering constraint in Constraints is what makes that coherent.

### 5. q6 IS FALSIFIED — offline reaches NONE of the five sites, and the check is a deliberate one-line fault instead

q6 was settled by verification as "run it with the network off". Re-reading it against the code:
`useLibrary` returns `error: query.error` (`AnimeRepository.ts`:73) and `[id].tsx`:170-179 replaces **the
entire screen** with `LoadFailure` whenever that is truthy. A persisted library paints first (plan 19
step 3) and then the failed background refetch sets the error, so the Detail screen becomes a
`LoadFailure` within seconds of a cold offline start — before a title can be tapped. And the preview
screen is reachable only through Discover, which needs the network to answer at all. **Offline therefore
reaches the dialog, the Detail block and all three preview sites: never.**

**The replacement, asked and answered 2026-11-23:** a one-line `throw` added to
`getAnimeDetailCached` by hand, all five sites looked at, "Try again" pressed, then
`git checkout src/repositories/apiCache.ts` and one site confirmed to recover. It is the same move as
plan 63's deleted row and plan 64's invalid `MAL_CLIENT_ID` — **manufacture the precondition rather than
wait for the world**, which is round thirty-two's standing lesson. It becomes **CHECK AC** when the plan
is built (AA is plan 68's, and A–Z are spent).

**The line must not be committed**, and the step says so in the message and the commit.

### 6. Two retry triggers have to be added, which q3 did not price

The dialog's retry is plan 69's held object being cleared — free. The two screen sites have no such
object: each fetches in a `useEffect` keyed on a MAL id (`[id].tsx`:134-142, `preview.tsx`:74-84), and a
retry needs a dependency that changes. So **one `attempt` counter per screen**, included in the effect's
deps, incremented by the button. Mechanical, two small pieces of state, named here so it is not
discovered mid-build.

### 7. Where the unified absence string lives (q4's "defined once where the test can pin it")

**`NO_SUMMARY_MESSAGE`, exported from `src/repositories/SynopsisRepository.ts`.** The precedent is
`errorMessage.ts`:66's `MAL_LINK_LOST_MESSAGE` — a user-facing constant exported from
`src/repositories/` precisely so a test can pin it. `SynopsisRepository` is what produces the
"resolved, no synopsis" condition for two of the three sentence sites, and `EntryImageDialog` already
imports from `src/repositories/`. The **text is `'No summary available.'`** — the shorter form, already
at two of the three sites. `src/domain/` was considered and rejected: it holds derivation logic, not UI
strings. This is the one placement nobody was asked about; it is recorded here so review can overturn it
cheaply.

### 8. A candidate left for round thirty-nine, found by finding 5 and deliberately not fixed here

**A persisted library that painted correctly is thrown away for a `LoadFailure` the moment a background
refetch fails.** `useLibrary` surfaces `query.error` with no regard for whether `query.data` exists, so
every screen gated on it (`[id].tsx`:170, `index.tsx`:419, `recommend.tsx`:632, `reconcile.tsx`:220)
replaces real, freshly painted content with "Couldn't load your library." That is arguably the opposite
of what plan 19 step 3 was for, and it is what makes this plan's check impossible to run offline. **Out
of scope** — different file, different question, wider blast radius than anything here.

### The steps as signed off — **six, where the PRD had five**

1. **`src/components/InlineLoadFailure.tsx`** — the sentence plus a contained "Try again", with the
   optional colour override for the hero blurb (finding 2) and a header citing `LoadFailure`'s
   "reads the same wherever the user hits one" and why this is not that component.
2. **Both repositories stop swallowing** — `getEntryPreview` and `getSynopsis` re-throw, headers saying
   what the old `null` cost and that guardrail #5's second clause is the authority.
   `NO_SUMMARY_MESSAGE` is exported here (finding 7).
3. **`src/domain/entryPreview.ts`** — `previewFor` widens to the three-way result (finding 4), with
   `__tests__/entryPreview.test.ts` extended to the failed case, every expected value derived from the
   Edge cases rather than from what the implementation returns.
4. **`EntryImageDialog.tsx`** — the failure outcome, `userFacingMessage(e, "Couldn't load this summary
   just now.")`, and a retry that clears the held failure so it can never be re-served (criterion 5).
5. **`[id].tsx` and `preview.tsx`** — real handlers on both `getSynopsis` calls, one `attempt` counter
   each (finding 6), the failure line **replacing** each `Pressable` rather than sitting inside it
   (finding 3), and all three absence sentences reading `NO_SUMMARY_MESSAGE`.
6. **One new test**, plus **CHECK AC** (finding 5) written into the message and the commit.
