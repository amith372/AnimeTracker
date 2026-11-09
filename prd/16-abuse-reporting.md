# PRD 16 — MAL §4(c) and the one address this app does not have

**Status: steps 1-3 done (step 1 on 2026-11-08, steps 2 and 3 on 2026-11-09); neither of the two
checks has been run, and step 4 is the user's own act.** The five
questions are answered under "Decisions" below; the address they left unnamed is
`src/domain/contact.ts`'s `REPORT_EMAIL`, answered 2026-11-09 as the user's own account address,
which is acceptable precisely because decision 1 keeps it behind a session. **Step 3 landed the same
day** — the notice gained a "Reporting a problem, under §4(c)" paragraph that states the
GitHub-account shortfall rather than hiding it, and `docs/research/mal-privacy-policy.md` gained a
dated note recording gap 2 closed and gap 3 *moved*, with its §2 table left unedited on purpose.
**Both step 3 edits were written before step 2's check had been run**, which each says of itself.
**Step 4 — sending — remains, and is the user's act.**
**Plan 32.** Arrived twice over: from plan 25 step 3's reading of the MAL agreement
(`docs/research/mal-api-agreement.md`, finding 4), which found the clause and found the app had no
answer to it; and from the user's decision of 2026-11-08 that **§4(c) is built before the §4(b)
notice is sent** (`docs/research/mal-4b-notice.md`, "Before you send it" question 3), which is what
makes this the next plan rather than a someday item.

> **A reading of a contract by the people bound by it, not legal advice.** Same standing as
> `prd/15-server-side-storage.md`: what this document is for is making sure the call is made
> knowingly, with the clause quoted, rather than left unknown.

---

## Decisions, 2026-11-08 — this is step 1, and it is done

**The answer to question 1 reshaped the plan, exactly as that question's fourth option said it
would.** The user is **not willing to publish an address on a public route** — and separately chose
**all three placements**, share page included. Those two readings pull against each other on their
face, since option B as written puts an address in that footer, so the tension was put back rather
than resolved by a session's judgment. **The resolution: the line is drawn at the session boundary,
not at the placement.**

1. **Where an address may appear: behind auth only.** The Account screen and the privacy notice are
   reachable only by someone who already has a session, so neither is a public route and both carry
   a real address. **The share page carries no address at any point** — it is served to anyone
   holding a URL, and that is the surface the decision protects.
2. **What the stranger gets instead: the public repository.** The share-page footer points at
   `https://github.com/amith372/AnimeTracker`, already public, already named in `CLAUDE.md`, and
   costing no address of the user's. **Its weakness is recorded rather than glossed:** filing
   anything there needs a GitHub account, so the stranger's route is **thinner than the account
   holder's**, and the Issues tab is unused by choice (`docs/agents/issue-tracker.md`) — enabling it
   as an inbound *reporting* channel is a different thing from using it as a tracker, and that is
   the basis on which this is acceptable. Reading the repo needs no account; filing does.
3. **A form was offered and not taken.** It was the one option that reaches a stranger with neither
   an address nor a GitHub account, and it was declined as what it is: a new public write endpoint, a
   new table and migration, rate limiting, and a rewrite of the privacy notice's "It asks the viewer
   for nothing: no login, no tracking, no record of who looked." **That sentence stays true**, which
   is the thing this decision buys.
4. **Affordance: visible text, no `mailto:`.** Nothing that can silently do nothing, and no `href`
   for a harvester — the latter mattering less now that no address is on a public page, but the
   former standing on its own.
5. **§4(c)'s monitor/restrict half: stated in this PRD and in one line in `build_plan.md`, not in
   `CLAUDE.md`.** The recommendation, taken. A discharged clause should not pay rent on every future
   session.
6. **§4(f)'s storage-jurisdiction sentence rides along in step 2**, same file and same check.

**What this costs, stated plainly so it is not discovered later.** §4(f)'s **contact and complaint
rows do not fully flip.** MAL's §15 floor is an email *and* a postal address, §10 a named officer;
what this plan delivers is an address reachable only by someone who already has an account, plus a
repository link for everyone else. **That is a genuine improvement on silence and short of the
floor**, and `docs/research/mal-privacy-policy.md`'s note in step 3 must say so rather than record
the rows as closed. Success criterion 4 is therefore **partially** met by design, not by oversight.

---

## Problem

**§4(c), verbatim** (cited from `docs/research/mal-api-agreement.md` finding 4, not re-fetched):

> "You agree to monitor the use of Your Applications for any activity that violates applicable laws
> … and promptly restrict any offending users … **You agree to provide a resource for users of Your
> Applications to report abuse of Your Applications.**"

**The app provides none, confirmed in code 2026-11-08** rather than merely unrecorded: there is no
`mailto:`, no contact line, no address and no report surface anywhere in `app/` or `src/`. The
nearest thing is `app/onboarding/privacy.tsx`, which tells the user what is stored and offers no way
to say anything back.

**Three obligations converge on one missing string.** The §4(f) comparison landed the same day
(`docs/research/mal-privacy-policy.md`) and two of its five `less-protective` rows are the same hole:

| Row | MAL's floor | Ours |
|---|---|---|
| §4(c) abuse reporting | §4(c) requires a resource | none |
| §4(f) contact route | §15 email **and** postal address, §10 a named DPO, §8 EU/UK representatives | no email, no address, no named person |
| §4(f) complaint route | §15 complaints, §8 supervisory authority, §9 the ANPD | none, and none implied |

So **one published address, named in the right places, closes all three.** That is the whole of this
plan's value, and it is why this is small work with a disproportionate return.

**And it gates outward-facing correspondence.** The §4(b) notice is drafted and unsent; the user's
decision was that it should describe a real in-app reporting resource rather than a contact line at
the bottom. Until this lands, that notice cannot go, and until the notice goes, §4(b) is undischarged
against a Render deploy this repo already owes. **This is the shortest path to unblocking three
things.**

---

## Success criteria

1. **A user who wants to report something can find out how, from inside the app**, without being
   told by the developer and without an account on any other service.
2. **A stranger holding a share URL can too**, since they are the likeliest reporter of a published
   list and the only population with no account. They see one page and never the Account screen.
   **Amended by decision 2:** what they get is the public repository, not an address — a thinner
   route, knowingly chosen, because the alternative was publishing an address or building a form.
3. **The address is one constant in one module**, not three string literals that can drift. Drift is
   how a reporting route stops working silently.
4. **`app/onboarding/privacy.tsx` names it**, which is what moves §4(f)'s contact and complaint rows
   and is the reason this is not purely a §4(c) plan. **Amended by the decisions: it moves them
   partway, not to the floor** — MAL's §15 is an email plus a postal address plus a named officer,
   and an auth-gated address is less than that.
5. **Nothing claims more than it can do.** No "we respond within N days", no "24-hour" promise, no
   implied moderation team. A one-person non-commercial app says what is true.
6. **The §4(b) notice's "Review" paragraph names the resource** once it exists, so the notice that
   goes out describes the app as it then is.

---

## Options, with a recommendation

### A. One line beside `MalAttribution`, on all seven surfaces
`src/components/MalAttribution.tsx` already renders on the Library, Discover, Recommendations, the
login screen, Series Detail, the privacy screen, the share page and the web sidebar. Appending a
report line there discharges §4(c) everywhere in one edit.
**Rejected.** It publishes a personal address on every screen of the app for no §4(c) gain — the
clause asks for *a* resource, not a persistent one on every view — and it puts a contact line on
Discover and Recommendations, which are browsing surfaces where it reads as clutter. It also couples
two unrelated obligations into one component, so a future change to either moves both.

### B. Account screen + share-page footer + one sentence in the privacy notice · **recommended**
Three placements, one constant:
- **`app/onboarding/account.tsx`'s `dataSection`** — already the app's self-service compliance
  surface, holding "What this app stores" and the delete button. A report item belongs with those
  two, not apart from them. Reachable by a guest, who has no email and still gets the same section.
- **`app/s/[slug].tsx`'s existing `ListFooterComponent`** — one line beside the attribution already
  there. This is the only surface criterion 2 can be met on. **Amended by decision 2: that line
  carries the repository URL, not an address**, this being the one public route.
- **One sentence in `app/onboarding/privacy.tsx`** — which is what closes §4(f)'s two rows, and is
  also where a reader who has just been told what is stored is most likely to want a way to object.

**Why this and not C:** the clause's population is "users of Your Applications", and a share-page
viewer is a user of the application in the only sense available to them.

### C. Account screen only
Lowest exposure, and it fails criterion 2 outright: the share-page viewer, who is the one with
something to report, cannot reach it. **Rejected on that alone.**

### D. A dedicated `/report` route linked from both
Avoids rendering the address as text on a public page by putting it one hop away.
**Rejected as the first move, kept as an answer to one open question.** The address still has to
appear on that page, so it moves the scraping exposure rather than removing it, and it adds a route
and a navigation path to discharge a clause that asks for a resource, not a page. If question 1 is
answered in a way that makes a public-page address unacceptable, this is where to come back to.

---

## Scope

**In:**
- One module holding **both** constants as single exported values — the contact address and the
  repository URL — with the comment convention this repo requires, and a comment saying which
  surface each is for and why they differ.
- The three placements of option B, as amended by the decisions: **address** on the Account screen
  and in the privacy notice, **repository URL** in the share-page footer.
- **One sentence in the privacy notice naming the storage jurisdictions** — §4(f) gap 2
  (`ap-southeast-2`, and Groq for the de-identified title list the notice already discloses). It is
  in because it is the **same file, same sitting and same check** as criterion 4's sentence, and the
  standing lesson from the font work is that opening one file twice for two one-line changes is the
  thing to avoid. Facts already in `prd/8-closer-region.md`; nothing to research.
- **The stale comment in `src/components/MalAttribution.tsx`** — its first two lines still say the
  agreement "obliges us" to show the attribution, which guardrail #4 was corrected on 2026-11-08 to
  say it does **not** (§3(a)(xiii) permits it; no clause requires it, and the line stays by our
  choice). It is the last place in the codebase asserting the old reading, plan 31 step 2 having
  corrected the docs and missed it. In scope because this plan is the next thing to open that file's
  neighbourhood, and a one-comment correction with a negative lifespan elsewhere has a positive one
  here.
- A dated note appended to `docs/research/mal-privacy-policy.md` §3 recording that gaps 2 and 3
  closed, and by what.
- The sentence added to `docs/research/mal-4b-notice.md`'s "Review" paragraph.

**Explicitly out:**
- **§4(c)'s first half — "monitor … and promptly restrict any offending users."** There is no second
  user to monitor: no account can read another's data, there is no directory, no comments, no inbox
  and no multi-user surface of any kind (`CLAUDE.md`'s Non-goals). The one thing a user can publish
  is a share link, and the restriction mechanism for it **already exists and is in the owner's own
  hands** — "Stop sharing" revokes the URL permanently and immediately. **This is stated, not
  skipped**, because a clause left unmentioned reads as unmet; see open question 4 for where it gets
  stated.
- **The other three §4(f) shortfalls.** Children/minimum age is a **product decision** the reading
  explicitly declined to make for the user; policy-change notification needs a version on the
  consent record, which is a schema change; and the nine `not-addressed` rows do not breach the
  floor. None is bundled here — three obligations in one step is how a step stops having a check.
- **Any schema change.** No file is added to `supabase/migrations/`. The consent record is untouched.
- **Sending anything to MAL.** Still the user's act.
- **A support inbox, a ticketing system, an auto-reply, or any promise of response time.**
- **Obfuscating the address** (entity-encoding, image rendering, `name [at] domain`). It defeats
  copy-paste for the legitimate reporter, and keeping it off the public route entirely is the real
  answer to scraping — which is what decision 1 does.
- **A report form, and any public write endpoint.** Declined at step 1; see decision 3.
- **Any address on `app/s/[slug].tsx`.** Decision 1, and the one line of this plan that a later
  change should not quietly undo.

---

## Constraints

- **No new dependency.** `expo-clipboard` is already in the stack from plan 4's "Copy link", which
  is what a copyable address would use.
- **A `mailto:` cannot be the only affordance.** A native device may have no mail client registered
  and a browser may have no handler, in which case the tap does nothing and the user has no address
  — so the address must be **visible as text** regardless of whether it is also a link. This is the
  same failure mode as a copy button that is silently absent, and the same reason it is a constraint
  rather than a preference.
- **The address is the user's own PII.** Publishing it on a page strangers can open is the user's
  decision to make and nobody else's, which is why question 1 blocks the whole plan rather than
  being a detail of it. It must also never be logged (`CLAUDE.md` Conventions).
- **The share page is read by someone with no account and no app.** Whatever the line says must make
  sense with no prior context — it cannot say "your account" or assume the reader owns the list.
- **Guest accounts have no email address.** The section must render identically for them; it is a
  way to reach *us*, not a thing that depends on who they are.
- **Nothing on the share page may become a form.** Criterion 5 plus `CLAUDE.md`'s Non-goals: a text
  input on a public route is an abuse surface of its own, and the privacy notice's "It asks the
  viewer for nothing: no login, no tracking, no record of who looked" is a promise this plan must
  not falsify.
- **Expected test figures are derived on paper**, per the standing rule — which here means the test
  asserts the constant appears on the three intended surfaces and nowhere else, written from this
  document rather than from what the implementation produced.

---

## Edge cases

- **A guest on the Account screen.** No email, no MAL link; the report item must still be there and
  must not be worded as though they have an account.
- **No mail client / no handler.** Covered by the constraint above: text first, link second.
- **Clipboard unavailable.** `navigator.clipboard` needs a secure context; the deploy is HTTPS and
  `localhost` counts as secure, so this is not a live problem — but a copy that fails must leave the
  address on screen, not a toast saying it worked.
- **The share page with an empty list.** The footer renders through `ListFooterComponent` beside an
  empty state; the line has to sit correctly there too, which is the state most likely to be missed.
- **A revoked link.** The page is gone, so the reporting line on it is too. Anyone who needed to
  report *that* list no longer has a surface — which is an argument for the address being somewhere
  more durable than the page itself, and is the strongest point in option D's favour.
- **Scraping.** An address on a public page will be harvested. The mitigation is the user's choice of
  address, not markup tricks.

---

## Open questions — **question 1 blocks every step; nothing is written until it is answered**

1. **What address?** This is a literal string shown to users and no session can invent it. The
   options as this document sees them: the user's existing personal address; a dedicated alias
   (a `+` suffix on the same mailbox is free and filterable, but it reveals the base address to
   anyone who strips it, so a genuinely separate address is stronger); or a non-email route, which
   pushes toward option D. **The real question underneath it is whether the user is willing to have
   an address on a page strangers can open** — if not, option D and a different answer here.
2. **Option B's three placements, or fewer?** Specifically: does the share page carry it, which is
   the only placement that meets criterion 2 and the only one that exposes the address publicly?
   Dropping it would satisfy §4(c) for account holders alone, which is a narrower reading of "users
   of Your Applications" than this document takes.
3. **A live `mailto:` in addition to the visible text, or text alone?** The constraint settles that
   text is mandatory; this is only about whether it is also tappable. A link is a real convenience on
   mobile and a real scraping signal on the web.
4. **Where does §4(c)'s monitor/restrict half get stated?** This PRD's scope-out is one place, but a
   PRD is deleted when its last check clears. The alternative is one line in `CLAUDE.md` — which
   loads every session and therefore pays rent forever, against the benefit that a future session
   reading §4(c) finds the reasoning instead of re-deriving it. **Recommendation: PRD only**, and
   let `build_plan.md`'s §4(c) entry carry the one-line version, since that file already holds the
   other obligations' status.
5. **Is the storage-jurisdiction sentence (§4(f) gap 2) in this plan, as scoped above, or its own?**
   **Recommendation: in**, for the same-file reason given. The counter-argument is that it makes the
   step's check two things rather than one.

---

## Implementation plan

**Step 1 — sign-off.** The five questions above. Nothing is written before it. This step *is* the
decisions, exactly as `prd/15`'s step 1 was.

**Step 2 — the two constants and the three placements.** One module exporting the address and the
repository URL, each commented with which clause it answers and which surface it is for; the Account
screen item; the share-page footer line carrying the **repository URL**; the privacy-notice sentence
plus the storage-jurisdiction sentence; the `MalAttribution` comment correction. Tests written from
this document, not from what the code returns: each constant is a single source, the address reaches
the two auth-gated surfaces, and **a test asserts the address does not appear in `app/s/` at all** —
that last one is the executable form of decision 1, and the one most worth having, since a later
change could otherwise reintroduce it silently.
**Check the user runs:** on a local dev server (`npx expo start --web`) — open **Account**, and the
report item is there with the address readable, for a signed-in account *and* for a guest; open
**"What this app stores"**, and it names the address, where the data is held, and nothing it cannot
do; then open a **share link in a browser where you are not signed in** (a private window is the
easy way) and confirm the footer carries the repository line beside "Data from MyAnimeList" **and no
address of yours**, including on a list filtered down to nothing. **Failure** is any address on the
share page, an address missing from either auth-gated surface, a line that reads as though the
share-page viewer owns the list, a tappable link where decision 4 said visible text, or any promise
of a response time.

**Step 3 — the two documents that describe the app to MAL.** The sentence in
`docs/research/mal-4b-notice.md`'s "Review" paragraph naming the in-app resource and where it is —
and saying plainly that the public page points at the repository rather than an address, since a
notice that overstated this would be worse than one that said nothing. The dated note under
`docs/research/mal-privacy-policy.md` §3 recording that gap 2 closed, and that gap 3 **moved rather
than closed**, per the decisions' own accounting. **The reading's table is not edited** — a reading records what was true on the date it was
read, and silently flipping a verdict inside it would corrupt the one instrument that can find this
app short of the §4(f) floor.
**Check the user runs:** read the notice end to end once more as MAL would. It must now describe a
reporting resource that exists, and the "Review" paragraph must not have become a second
compliance argument. **Failure** is a notice that still points only at a contact line, or a §4(f)
reading whose table has been rewritten rather than annotated.

**Step 4 — the user's own act, and not a step a session can take.** Fill the notice's four
placeholders, confirm no Client ID is in it, and send. This is listed so the plan's shape is honest:
§4(c) was built in order to unblock it.
