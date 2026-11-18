# PRD 35 — An age and a version

> ## SIGNED OFF 2026-11-18 — q1 read first and alone, and **it reversed q2**
>
> Part of the "sign off all" sitting. **q1 was answered (a) and executed the same day**: the re-read
> is appended to `docs/research/mal-privacy-policy.md` as a dated section, with the index row
> updated. **The page is unchanged — `LAST UPDATED: October 16, 2026`, identical to the 2026-11-08
> read** — so the expected outcome arrived. It still earned its keep, for a reason that has nothing
> to do with change:
>
> **§11's three numbers are not floor ages, and this document assumed they were.** They are the
> lines at which parental consent must be **verifiable**. Below them access is permitted *with*
> verifiable consent — the U.S. clause says so outright — and above them a minor still needs a
> parent's permission and supervision. **§11 sets no hard minimum age at all**, and it reaches "an
> individual considered a child in another jurisdiction", an open-ended fourth category with no
> number. So q2(a)'s stated warrant — *"16 is the highest of §11's three thresholds, so taking it
> globally satisfies all three"* — **was wrong**: a 16+ affirmation would be **stricter than MAL's
> own policy**, not a mirror of it.
>
> **q2 — (d): no age gate, recorded as a decision.** Not the recommendation. `build_plan.md` had
> flagged this as the one answer in the set to be *read rather than taken*, and the read is what
> decided it: there is no threshold here to mirror, the app is personal and non-commercial with a
> known circle of users, and asserting a rule MAL itself does not apply is not a compliance gain.
> **The decision and its reasoning are the deliverable** — a later session must not re-open this as
> a wording fix.
>
> **q3 (a)** — one paragraph naming `REPORT_EMAIL` as the parental route, leaning on the existing
> `delete-account` function for the deletion half; no response period promised, since MAL promises
> none for this either. **It must read coherently beside q2(d):** the notice asks no age *and* names
> a route by which a parent may have data removed. **q4 (a)** — an integer constant plus a
> `privacy_notice_version` column, because an integer is the only form a human decides deliberately,
> and §14's duty attaches to **material** change. The device key becomes structured, and
> `readDeviceConsentAt`'s rule that blank, missing and throwing are all absence must survive
> verbatim, with **unparseable** added as a fourth member. **q5 (a)** — re-gate, and keep the
> earliest acceptance in a second column; the original `privacy_consented_at` is never overwritten.
> **q6 (a)** — one in-app mechanism covering every account kind; no email path.
>
> **q7 — (b), minus the half q2 removed.** The text-and-version pairing is still the assertion an
> honest mistake trips. **But its second limb was "pin the threshold 16 against the page it came
> from", and under q2(d) there is no 16 in user-facing copy to pin** — so that assertion is dropped
> rather than written against nothing. Everything else is mutation-checked separately, the standing
> bar.
>
> **What the read added that the plan should carry.** §14 confirms: amendment at any time, **no
> notice period anywhere**, active notice only for *material* changes and only to an account that
> supplied an email — materiality being MAL's own undefined judgment. The "already collected" clause
> verbatim: *"Information collected prior to the time any change is posted will be used according to
> the rules and law that applied at the time the information was collected."* The operative moment
> is **when the change is posted**, not when it takes effect or when anyone is told — which is
> precisely what makes q5(a)'s second column the right shape.


**Plan 49. Written 2026-11-16 by round twenty-one of the asking. NOT SIGNED OFF — seven questions,
each with a recommendation. q1 is to be asked and answered alone, before the other six are put at
all.**

| | answer |
|---|---|
| **Q1** re-read §11 and §14 before designing against them | open — **ask this one alone** |
| **Q2** whether the app asks an age, and in what form | open |
| **Q3** the parental route and the deletion duty | open |
| **Q4** what the notice version *is*, and where it lives | open |
| **Q5** what happens to an account whose version is behind | open |
| **Q6** how a change is notified, given two of three accounts have no address | open |
| **Q7** what holds it, and what the check is | open |

**Round twenty-one's pick, and the user chose the two rows *together*** — over a third `EntryKind`
and over a `kind`-collision rename the round brought. **Why one plan and not two:** round sixteen
found the entanglement neither entry names (both want the same `deviceConsent.ts` format change,
which today holds one bare ISO string under one key), and this round found three more. They ride the
same notice screen, they both change `consentDestination` — the function that, in its own words,
**is** the compliance property — and they are rows 1 and 4 of one §4(f) comparison. Split, the second
one pays the format change twice.

**These are the last two open rows of `docs/research/mal-privacy-policy.md`'s comparison** (21
protections rated; 7 no-less-protective, 5 less-protective, 9 not-addressed). Three of the five
less-protective rows were closed by plan 32 on 2026-11-09. **Round ten declined the policy-change
row on cost.** This round's reading changes that estimate in both directions and is why the entry is
worth reopening rather than re-declining.

---

## Problem

### What §4(f) actually requires, from the file that owns it

Both rows are measured against MAL's own policy, read end to end 2026-11-08 and recorded in
`docs/research/mal-privacy-policy.md`. **§4(f) is a floor, not a ceiling** — where our notice speaks
it is consistently *more* protective, which the clause permits. **Every shortfall is a silence**, and
these are the two left.

**§11 Children, verbatim from the reading:** the Sites are not directed to children; MAL does not
knowingly collect from them or let them register without **verifiable parental consent**. Three
thresholds — **under 13 in the US** (COPPA), **under 16 in Europe**, **under 13 elsewhere**. Data
collected from a child without verified consent "will delete such information." Minors above the
thresholds may use the Sites only with a parent's permission and supervision. A parent may review,
correct or delete the child's data or revoke permission, by request naming the child, the username
and the parent.

**Ours:** silent. No age gate, no parental route, sign-up open to anyone. Rated `less-protective`.

**§14 Changes, verbatim:** MAL may amend at any time; amendments are posted and the page's own date
states the last revision. **Material** changes are notified **by email** to the account address
*where one was given*, **or by notice on the Sites**. Before using data for a materially different
purpose, users get **an opportunity to opt out**. Continued use after an amendment constitutes
acceptance. **Data already collected stays under the rules in force when it was collected.** No fixed
advance-notice period is promised.

**Ours:** `privacy_consented_at` holds a timestamp and no version, so **a changed notice is
indistinguishable from the one consented to.** Rated `less-protective`.

### The clause that changes what the version is *for*

The entry in `build_plan.md` justifies the version on the ground that a changed notice is
indistinguishable from the consented one. True, but that is the weaker reason. **§14's last
substantive clause — "data already collected stays under the rules in force when it was collected" —
is a floor that cannot be met at all without knowing which version governed which data.** A version
on the consent record is not record-keeping hygiene beside the real fix; **it is the only thing that
can discharge that clause**, and it is the clause nobody in this repo had cited for it.

### Five presence checks, not two

The entry says a version "has to reach two Edge Functions as well." It reaches **five** gates, and
the most important of them is not an Edge Function:

| gate | what it reads | shape |
|---|---|---|
| `src/domain/consentGate.ts` — `consentDestination` | `accountConsented` | **`boolean`**, and `deviceAcceptedAt` collapsed to one |
| `src/domain/candidateGenerator.ts`:98 | `privacyConsentedAt` | `if (!privacyConsentedAt)` |
| `src/domain/tasteProfile.ts`:214 | `privacyConsentedAt` | `if (!privacyConsentedAt)` |
| `supabase/functions/taste-candidates/index.ts`:194 | `meta.privacy_consented_at` | `if (!meta?.privacy_consented_at)` |
| `supabase/functions/taste-profile/index.ts`:146 | `meta.privacy_consented_at` | `if (!meta?.privacy_consented_at)` |

**`consentDestination` takes a boolean on purpose.** Its own header: *"This function **is** the
compliance property, which is the whole reason it is a pure module in `src/domain/` rather than a
fourth `if`"* — and its `accountConsented` doc says the caller resolves the hook's tri-state before
calling, *"because 'unknown' is not a destination."* A version turns that boolean into a comparison,
which changes the signature of the one function the whole §4(f) ordering is tested through, plus
`__tests__/consentGate.test.ts` and `__tests__/consentBeforeSignup.test.ts`.

### The finding that makes the expensive row cheaper

`prd/18` criterion 2 — the reason round ten's cost estimate was high:

> **The account's `privacy_consented_at` keeps the *earliest* acceptance.** The flush must never
> overwrite a stamp that is already there — the notice's own "You accepted this notice on this
> account" line, **and any §4(b) answer about when**, both depend on it being the first date and not
> the latest.

**The first of those two reasons is not true, and the second is.** `app/onboarding/privacy.tsx`:225
renders exactly *"You accepted this notice on this account."* — **no date**, and
`toLocaleDateString` and every other date formatter appear **nowhere** in `app/` or `src/`. The
stored timestamp has never been displayed to anyone.

So the column is a **records** value, not a UI value, and that cuts both ways:

- **Cheaper than round ten thought:** re-gating on a version bump does not have to answer "which
  date does the screen show", because the screen shows none. No copy changes, no second date in the
  UI, no user-visible behaviour attached to the choice.
- **And still binding:** §4(b) is a real duty and §14's "rules in force when it was collected" is
  another, so the earliest acceptance still has to survive. It survives as a stored fact, which is
  a cheaper thing to preserve than a displayed one.

**One stale comment, named so it gets fixed rather than propagated.** `consentGate.ts` says a flush
on every sign-in *"would do it invisibly, on the very screen that reports that date back to the
user"*. It does not report the date. **The call site in `app/(tabs)/index.tsx`:298 gets it right** —
*"invisibly, since nothing on screen shows that date"* — so this is one of two comments about one
fact, with the older one wrong. `prd/18` criterion 2's first clause has the same error and the same
fix.

### Two of three accounts have no address to notify

§14's email half says "to the account address **where one was given**". This app has three ways to
get a session, and only one of them gives one:

- **Email/password** — a real, deliverable address.
- **"Continue with MyAnimeList"** — `supabase/functions/mal-oauth-callback/index.ts`:140 creates the
  Supabase account with a **synthetic address**, `mal-${id}@mal-users.animetracker.app`, and
  `email_confirm: true` so nothing ever tries to deliver to it. **The domain is not one this project
  owns.** The comment above it says why: *"MAL's API never exposes an email."*
- **Guest** — `src/account/guestMode.ts`:27 calls `supabase.auth.signInAnonymously()` with no
  arguments. There is no address at all.

**So "notify by email" is impossible for two of the three kinds, and a naive implementation would
post mail at a domain that does not exist.** §14's own alternative — "or by notice on the Sites" — is
the only mechanism that reaches everyone, and **the version column is what makes it targetable**,
because there is no mailing list to send to instead. That is q6, and it is a second independent
reason the version is the load-bearing piece rather than an adjunct to a notification feature.

### Why the age row is a product decision and not a wording fix

`docs/research/mal-privacy-policy.md` says so in its own words: closing it *"takes a stated minimum
age and a parental route — and a decision first about whether this app wants an age gate at all,
which is a product question for the user, not a wording fix."* The other four rows were wording; this
one is not, and that is why it has sat open through eleven rounds.

**Two things the repo already has that it did not have when the row was written.** Plan 34 shipped
the pre-session notice and the device record, so **there is now a screen that runs before sign-up on
all three paths** — an age affirmation has somewhere to live that did not exist in 2026-11-08. And
`supabase/functions/delete-account` exists, so §11's deletion duty has a mechanism already.

**Round fifteen's open question is answered by the floor itself.** It found, correctly, that
`consentDestination` fires on no-session-no-device-record before `/onboarding/login` on **all three**
auth paths, and framed the consequence as *"a decision about where to ask, not something the
mechanism gives you"* — an age field riding the notice reaches the MAL path too. **That is not a
problem to solve; it is the right answer arriving for free.** §4(f) asks us to be **no less**
protective than MAL's floor, so asking on every path is compliant and branching would manufacture a
path that asks nothing. The screen has no other reason to branch, and now it has none at all.

### Guardrail #6 does not reach either value, and that is checked rather than assumed

An age affirmation and a notice version are both **content generated in this app** — not obtained
from the MAL API — which is the same §4(f) qualifier guardrail #6 uses for a `watch_state`, a
`manual_status`, a `drop_reason` and an arc tick. Round thirteen found this and it still holds.
**So guardrail #6's standing rule — "Adding a new category of MAL-obtained user data to Postgres is a
decision that goes back to the user" — is not triggered by this plan**, and nothing here changes the
three things that *are* in §3(c)'s scope (the MAL identity fields, the tokens, the import seed). Said
explicitly because the alternative is a future session re-litigating it.

---

## Success criteria

1. **No account of any of the three kinds is created until the notice has been displayed,
   affirmatively accepted, and — if q2 adds one — the age affirmation given.** On all three auth
   paths, with no path that skips either. This is `prd/18` criterion 1 with one clause added, and it
   stays the thing `consentDestination` makes testable.
2. **A changed notice is distinguishable from the one consented to, per account, with no
   ambiguity** — and an account that predates the version carries no invented consent.
3. **The earliest acceptance stays recoverable.** `prd/18` criterion 2's surviving half, now resting
   on the §4(b) duty and §14's "rules in force when it was collected" rather than on a screen that
   does not show it.
4. **Rows 1 and 4 of the §4(f) comparison move off `less-protective`**, with
   `docs/research/mal-privacy-policy.md`'s table **left as the dated record and the change appended**
   — that file's own convention, stated in its 2026-11-09 appendix: *"The table in §2 is deliberately
   not edited. A reading records what was true on the date it was read."*
5. **Every guardrail `prd/18` put in survives**: unreadable or empty storage fails toward showing the
   notice; the share page and the password-reset route stay ungated; the destination decision stays a
   pure, tested function.
6. **The device record carries both values, and a half-written record still reads as absent.**
   `deviceConsent.ts` holds one bare string today and treats blank, missing and throwing identically;
   two values means a structured value, and that discipline is the thing most likely to be lost in
   the change.
7. **No new category of MAL-obtained user data reaches Postgres.** Both values are generated here.

---

## Scope

### In

- An age affirmation (q2) and a parental/deletion route (q3) on the existing notice.
- A notice version (q4), its column, its device-side twin, and what a behind-version account does
  (q5).
- The notification mechanism (q6), which the three account kinds constrain.
- `consentDestination`'s signature and the four other presence checks.
- The two stale comments: `consentGate.ts`'s "reports that date back to the user", and `prd/18`
  criterion 2's first clause.
- An appendix to `docs/research/mal-privacy-policy.md`, never an edit to its table.

### Explicitly out

- **The three `not-addressed` rows worth separating out** — browser storage on web, the security
  standard of care, and the no-100%-guarantee disclaimer. The reading is explicit that the nine
  `not-addressed` rows **do not breach the §4(f) floor and should not be treated as if they did.**
  Two of them are genuinely worth doing and neither is this plan.
- **Geolocation of any kind.** §11's thresholds differ by region; this app will not learn where
  anyone is in order to apply the cheaper one. q2's recommendation takes the strictest threshold
  globally instead, which is the whole reason it is recommended.
- **A date of birth as stored data**, unless q2 is answered that way. Storing one would be *more*
  personal data than the notice's own "no analytics, advertising or tracking of any kind" posture
  invites, for no additional compliance reach.
- **An opt-out mechanism for a materially different purpose** (§14's middle clause). The app has no
  purpose-varying feature and no settings surface to put a toggle on; the clause bites when a new
  purpose is introduced, and the plan that introduces one is where it belongs.
- **A re-read of the API agreement.** `docs/research/mal-api-agreement.md` already settles §4(f)
  itself; q1 is about MAL's *privacy policy*, which is the thing being compared against.
- **The remaining contact/complaint shortfall.** Closed partway by plan 32 and recorded as partway;
  MAL's floor is an email *plus* a postal address *plus* a named officer, and a personal
  single-developer app's answer to the latter two is its own decision, not this plan's.

---

## Constraints

- **`consentDestination` is the compliance property and is boolean-shaped on purpose.** Its three
  inputs are `hasSession`, `deviceAcceptedAt: string | null` and `accountConsented: boolean`, and its
  doc says "unknown is not a destination". Whatever q4 and q5 decide has to arrive as resolved inputs
  at this function, not as a tri-state inside it.
- **The flush must stay conditional on the *account* having no stamp**, not on the device having a
  record. `markPrivacyConsent()` upserts `now`, so the alternative overwrites the original date. This
  is the row `consentGate.ts` calls "the row that matters most".
- **`deviceConsent.ts` holds one bare ISO string under one key** (`animetracker-privacy-consent`),
  and **a throw is an absence, never a consent** — a blank string, a missing key and a throwing
  accessor are deliberately the same input. Both §4(f) rows want a second value beside it, which is
  round sixteen's entanglement.
- **`20261011000000_privacy_consent.sql`: `privacy_consented_at` is a nullable `timestamptz` on
  `user_library_meta`,** deliberately *not* `not null default now()` because "defaulting it would
  record consent nobody ever gave". **The same rule binds any new column**: an existing account must
  read as behind, not as consenting. The migration also notes `authenticated` has **no delete grant**
  on that table — a client may supersede the row, never remove it.
- **`user_library_meta` is the per-account singleton row** read on every cold start, which is why
  consent rides it rather than taking its own table: the gate costs no extra round trip, and with no
  local database every read is a real network hop.
- **The two Edge Function gates read through `supabaseAdmin`** and return 403 with a user-facing
  sentence. A version comparison has to exist on the server too, or the client gate is advisory.
- **`prd/18` criterion 7 said the notice's *text* does not change** — that plan changed *when* it was
  shown, not what it said. **This plan changes the text**, which is a deliberate departure from a
  signed-off criterion and is recorded as one here rather than discovered later.
- **There is no settings or preferences surface** anywhere in the app. An age affirmation has exactly
  one place it can be asked — the notice — and no place it can later be reviewed or corrected, which
  is a real gap against §11's "review, correct" and is q3's content.
- **`docs/research/mal-privacy-policy.md`'s source has a short date.** `LAST UPDATED: October 16,
  2026`, read 2026-11-08, against an agreement from 2019 — and §14 lets MAL amend at any time with no
  notice period. The file says *"Re-read before leaning on it"*, and `CLAUDE.md`'s Vendor facts
  section says **a fact that decides compliance is re-read rather than assumed.** That is q1.

---

## Edge cases

- **An existing account with a stamp and no version.** It must read as behind without a backfill
  inventing a version it never saw — the migration's own rule, applied to the new column.
- **A device record from before the format change.** One bare ISO string under the existing key, with
  no version beside it. It has to read as *a consent to an unknown version*, which is "behind", not
  as absent (that would re-ask someone who did accept) and not as current.
- **Accepted pre-session under v1, signs up after v2 ships.** The device record says v1, the current
  version is v2, and there is no account yet. `consentDestination`'s `login` branch — today a bare
  presence test — has to compare versions, or the one path this plan exists to protect becomes the
  one path that skips the new notice.
- **A guest who converts to a real account.** The age affirmation and version follow the device
  record onto whichever account appears, which is already how the flush works — but the conversion
  path is `app/onboarding/account.tsx`, not the gate, and wants checking rather than assuming.
- **A shared device.** The device record is deliberately **not per-user** ("it is a fact about this
  device having displayed the notice"). An *age* is a fact about a **person**, not a device, so
  riding the same key means one person's affirmation can satisfy the gate for the next person at the
  same browser. The account-side value is the one that matters; the device-side one is a
  pre-sign-up convenience. **This asymmetry has to be stated in the code, because the key's existing
  comment argues the opposite for the thing it currently holds.**
- **Declining the age affirmation.** There is no "you cannot use this app" state anywhere in the app
  today, and inventing one is a screen. The cheapest honest answer is that the Accept button stays
  disabled, which is a state and not a screen — but it is a decision, and it belongs to q2.
- **`WATCHED_FORGOT`-style back-compat is not in play**, but the equivalent is: anything already
  derived from data collected under v1 stays under v1 by §14, and nothing in this app recomputes
  history, so there is no migration of past derivations to do. Recorded so nobody looks for one.

---

## The seven questions

**q1 is asked alone.** This is plan 46's ordering lesson and `prd/33`'s application of it: *when one
question's answer changes what another question costs, ask them in separate rounds, dependency
first.* Here q2 and q3 are costed directly against §11's thresholds and §14's mechanism, and **a
stale threshold would be built into an age gate's wording.** `prd/33`'s q1 earned its keep twice over
by being asked alone — it corrected a number and reversed another question outright.

**The asymmetry worth keeping, same as `prd/33`'s:** success criteria **2, 3, 5, 6 and 7 do not
depend on q1 at all.** The version half of this plan stands whatever the re-read says; only the age
half's *numbers* move.

### Q1 — Re-read MAL's privacy policy §11 and §14 before designing against them?

- **(a) Yes.** Run the `research` skill against the policy page, scoped to §11 and §14, and **append**
  to `docs/research/mal-privacy-policy.md` rather than writing a second file — the page is one source
  and a second file would make the index ambiguous about which is current. Re-state the three
  thresholds, the parental route, the notification mechanism and the "rules in force when collected"
  clause, each cited.
- **(b) No.** The reading is eight days old and `LAST UPDATED` was three weeks before it. Lean on it
  and spend the sitting on the product decisions.

**Recommendation: (a).** Three reasons, and the honest caveat first: **the likely outcome is
"unchanged", and this costs a background agent and a sitting.** Against that — §14 is precisely the
clause that lets MAL amend the page with no notice period, and **this is the plan designing against
§14 itself**, so leaning on a cached read of it is the one place the irony becomes a defect. The
standing rule is already written (`CLAUDE.md`: a fact that decides compliance is re-read rather than
assumed; the file: "Re-read before leaning on it"). And **the three age thresholds are numbers that
would be baked into user-facing copy** — the exact shape of fact `prd/33`'s q1 found wrong by 3dp.
**Scoped to two sections**, not the whole policy, because the other nineteen rows are not in play.

### Q2 — Does the app ask an age, and in what form?

- **(a) One affirmation at the strictest threshold.** A checkbox or a second button on the notice —
  "I am 16 or older" — stored as a boolean beside the consent record. **16 is the highest of §11's
  three thresholds, so taking it globally satisfies all three without ever asking where the user
  lives.**
- **(b) A date of birth**, stored and compared.
- **(c) A stated minimum age in the notice text, with no gate.** The cheapest; closest to the four
  rows plan 32 closed.
- **(d) No age gate at all, recorded as a decision.** The app is personal, non-commercial, and its
  users are a known circle.

**Recommendation: (a), asked on all three auth paths.** It is the least data that can represent the
fact — one boolean against (b)'s date, which would be new personal information collected by an app
whose notice says "no analytics, advertising or tracking of any kind", and which buys no additional
compliance reach. Taking 16 globally is what lets us skip geolocation entirely, which is scoped out
above for its own reasons. **(c) is a real option and would be defensible**: §11's floor includes a
mechanism, not just a statement, so (c) narrows the silence rather than closing it — but it is one
sentence and it can be done *as well*, which is why it is not the recommendation on its own.
**(d) is the one the user may well want**, and it is listed without prejudice: an age gate on a
single-developer personal app is friction in front of a notice, and `docs/research/` is explicit that
whether this app wants one is the user's question and not a wording fix. **If (d), the decision gets
recorded in the research file's appendix as a decision, so row 1 reads "declined, with a reason"
rather than staying an open silence.**

### Q3 — The parental route and the deletion duty

§11's floor is a route by which a parent may **review, correct, delete or revoke**, naming the child,
and deletion of a child's data collected without verified consent.

- **(a) One paragraph on the notice naming `REPORT_EMAIL` as the route**, leaning on the existing
  `delete-account` function for the deletion half. `REPORT_EMAIL` is already on the notice's last
  section (plan 32 step 3).
- **(b) (a), plus a stated period** within which such a request is answered.
- **(c) Nothing.** Deletion is already self-service from the Account screen, and there is no second
  user whose parent would write in.

**Recommendation: (a).** It is one paragraph against a floor that asks for a route, and the route
already exists — this is a disclosure, which is what §4(b) and §4(f) are about. **(b) is declined for
a stated reason:** MAL promises no period for this either (the 45-day figure in the reading is the
CCPA verifiable-request path, a different clause), so committing to one would be *more* protective at
the cost of a promise a single developer might miss, and a missed promise is worse than an unmade
one. **The "review and correct" half is the honest gap**, because there is no settings surface — the
paragraph has to say the route is the email, not a screen.

### Q4 — What is the notice version, and where does it live?

- **(a) An integer constant in `src/domain/`, plus a `privacy_notice_version` column** on
  `user_library_meta`, nullable, with the same "no default" rule the existing column has. The device
  key holds both values.
- **(b) A content hash of the notice text**, computed at build time.
- **(c) A date**, bumped when the text changes.

**Recommendation: (a).** An integer is the only one of the three a **human decides deliberately**,
and that is the property that matters: §14's duty attaches to **material** changes, so the artefact
has to be able to say "this edit was not material" — which a hash cannot (it re-gates on a typo) and
a date barely can (it re-gates on an edit that changed nothing). **The cost (a) carries and the
others do not:** an integer can be forgotten. Whatever q7 decides should make forgetting it fail
loudly, which is the one thing a hash would have given for free — so the test is where the hash's
only advantage gets bought back.
**Sub-decision inside this answer:** the device key currently holds **one bare string**, and two
values means a structured one (JSON under the same key, or a second key). Either way,
`readDeviceConsentAt`'s rule — blank, missing and throwing are all absence — has to survive verbatim,
and an **unparseable** value becomes a fourth member of that set.

### Q5 — What happens to an account whose version is behind?

The expensive half, and the one `prd/18` criterion 2 constrains.

- **(a) Re-gate, and keep the earliest acceptance in a second column.** Show the notice; record the
  new version and the new date; the original `privacy_consented_at` is never overwritten.
- **(b) Re-gate and overwrite the stamp.** Simplest. Loses the earliest acceptance, so criterion 2
  fails and §14's "rules in force when it was collected" has nothing to answer with.
- **(c) A one-time in-app notice that the notice changed, with no gate.** §14 says continued use
  after an amendment constitutes acceptance, so a notice without a gate is arguably the floor.
- **(d) The version column only, no re-gate.** Record-keeping, so the *next* plan can re-gate.

**Recommendation: (a).** **It is cheaper than round ten's estimate for the reason this round found:**
nothing on screen shows the consent date, so a second column protects a records duty rather than a
displayed value — no copy, no formatting, no second date in the UI. **(c) is the strongest
alternative** and deserves reading before taking (a): §14's own text supports it, and a gate in front
of a returning user is friction that a notice is not. The case for (a) over (c) is that the gate
already exists and the ordering through it is the tested compliance property, so (a) reuses the
mechanism while (c) builds a second, untested one beside it. **(b) is the trap**, because it is what
you get by doing (a) carelessly — `markPrivacyConsent()` upserts `now`, so re-gating without a second
column *is* (b).

### Q6 — How is a change notified, given two of three accounts have no address?

- **(a) An in-app notice for all three kinds**, which is §14's "or by notice on the Sites" and the
  only mechanism that reaches everyone.
- **(b) Email for email/password accounts, in-app for the other two.** Strictly more than the floor
  for a third of accounts.
- **(c) Email for all.** **Not available:** the MAL path's address is synthetic at
  `mal-users.animetracker.app`, a domain this project does not own, with `email_confirm: true` so
  nothing ever delivers to it; a guest has no address at all.

**Recommendation: (a).** One mechanism, stated in the notice, covering every account kind — and the
version column is what makes it possible to show it only to the people who need it, since there is no
mailing list. **(b) is declined for a specific reason rather than on cost:** it would mean a transactional
email path this app does not have (nothing in the repo sends mail except Supabase's own auth
templates), and it would deliver to one third of accounts while the other two thirds get the in-app
notice anyway — so it adds a second mechanism without removing the first. **(c) must be written down
as unavailable**, because "email everyone" is the obvious reading of §14 and the synthetic-address
fact is in exactly one line of one Edge Function.

### Q7 — What holds it, and what is the check?

- **(a) Extend `consentGate.test.ts` with the version comparison** — every input combination, as that
  file already does for presence — **plus a test that fails when the version constant is bumped
  without the notice text changing, or the text changes without the version bumping.** That second
  one is what buys back q4(b)'s only advantage. Check: a user run of the notice on a fresh profile
  and on an existing account.
- **(b) (a), plus pinning §11's three thresholds and §14's mechanism** against
  `docs/research/mal-privacy-policy.md`, in the shape `__tests__/vendorFacts.test.ts` already uses
  for the research arrangement — so a threshold in user-facing copy cannot drift from the cited
  reading.
- **(c) (a) only, with the check carrying the rest.**

**Recommendation: (b).** The text-and-version pairing is the assertion an honest mistake trips, which
is `vendorFacts.test.ts`'s own stated bar for what is worth pinning, and the threshold pin is the same
argument one level out: **the number 16 would otherwise exist in user-facing copy with nothing
connecting it to the page it came from.** Every assertion **mutation-checked separately** — plans 43
and 46 both ended that way and it is the standing bar.
**The check itself** is the user's, and it is three states on one screen: a fresh profile (notice,
age affirmation, accept, land on login), an existing consented account (no notice), and an account
whose version is behind (notice again, and the original date still in the row afterwards — which is
the only clause a script cannot confirm from outside the database).

---

## Implementation plan

1. **Put q1 to the user, alone.** Nothing else is asked this sitting.
2. **If q1 is (a): re-read §11 and §14** with the `research` skill, append to
   `docs/research/mal-privacy-policy.md`, add nothing to the index (the file is already listed), and
   write the result back into this PRD — `prd/33` step 2's shape exactly. **Ends with no code.**
3. **Put q2–q7 to the user**, each costed against step 2's answer.
4. **The migration** (q4, q5): the version column, and the second column if q5 is (a). One file, no
   default, the existing grants.
5. **`consentDestination` and its test** (q4, q5, q7) — the signature change, every input
   combination, mutation-checked. The pure function moves first and alone, because it is the
   compliance property.
6. **The four other gates**: two domain functions, two Edge Functions, and the Edge Functions
   deployed with `--use-api --yes`.
7. **The notice text and the age affirmation** (q2, q3), plus `deviceConsent.ts`'s format change
   (q4) with its absence discipline intact.
8. **The two stale comments** — `consentGate.ts`'s and `prd/18` criterion 2's first clause — and the
   research file's appendix recording rows 1 and 4 as closed or declined.
9. **The check** (q7), written into the message and the commit, nothing pushed until the user
   confirms.

**Step 5 is deliberately its own commit and comes before the gates that call it.** It is the one
piece whose correctness is a compliance property rather than a behaviour, and a revert of anything
after it should leave it standing.

---

## What this PRD does not know

- **Whether §11's thresholds and §14's mechanism still read as recorded.** That is q1, and the page's
  own date was three weeks before the reading.
- **Whether the user wants an age gate at all.** q2(d) is a live option; `docs/research/` is explicit
  that this is the user's question, and eleven rounds have left it open.
- **What "material" means for our own notice.** §14 attaches the duty to material changes and MAL
  does not define the word for third-party apps. q4(a)'s integer puts the judgement in a human's
  hands, which is a decision about *who* decides rather than an answer to *what counts*.
- **Whether the guest-conversion path carries the device record.** `app/onboarding/account.tsx`
  converts an anonymous account, and the flush lives in the gate rather than there. Named in Edge
  cases as wanting a check, not assumed either way.
- **Whether anyone has ever had to answer a §4(b) question about when consent was given.** The
  earliest-acceptance rule exists for that duty, and the duty has never been exercised — which is
  why the column's value being invisible went unnoticed for two plans.
