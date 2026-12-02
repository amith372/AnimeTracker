# PRD 18 — The account exists before the notice is shown

**Status: step 1 signed off 2026-11-09, the same day the PRD was written. Step 2 is buildable, and
is scheduled behind plan 33 because the user asked for that one first.**
**Plan 34.** Arrived from plan 25 step 3's reading of the MAL agreement and the §4(f) work that
followed it: `build_plan.md`'s "What is still owed" carries this as **§4(f)'s timing half — unmet,
and nothing in this repo named it before 2026-11-08**. Asked for by the user 2026-11-09, in the same
sitting as plan 33 and alongside it.

**It is the last unmet piece of §4(f) that is not a product decision or a schema change.** The five
shortfalls the 2026-11-08 comparison found (`docs/research/mal-privacy-policy.md`) are now: storage
jurisdiction **closed** (plan 32 step 2), contact and complaint routes **moved partway** (plan 32,
knowingly short of MAL's §15 floor), children/minimum age **a product decision the reading declined
to make**, and policy-change notification **a schema change**. This plan is none of those five — it
is the clause's *timing* requirement, which the comparison turned up separately and which no step
anywhere had named.

> **A reading of a contract by the people bound by it, not legal advice.** Same standing as
> `prd/15-server-side-storage.md` and `prd/16-abuse-reporting.md`: the point is that the call is made
> knowingly, with the clause quoted, rather than left unknown.

---

## Decisions, 2026-11-09 — this is step 1, and it is done

1. **Option A: the notice is the first screen.** With no session and no local acceptance, the app
   opens on the notice; accepting it records the device-level timestamp and goes on to the login
   screen, which is otherwise untouched. **No auth handler is opened** — which is also what
   satisfies `CLAUDE.md`'s rule about flagging auth-flow changes, by there not being one. The arrival
   cost is accepted rather than argued away: the first thing a new user sees is a privacy notice, and
   decision 2 is what makes that bearable.
2. **It leads with the `AtLogoMark` and the app's name** — three lines of JSX, and the difference
   between "a privacy notice" and "AnimeTracker, and here is what it stores". A session call on the
   recommendation; nothing about it is a product decision.
3. **No decline action.** Declining is leaving, the notice stands in front of sign-up rather than in
   front of the app's value, and a button whose only effect is to close a screen the user cannot pass
   is a control that does nothing. Recorded so the omission is a decision.

**What this does not buy, stated here rather than discovered later.** The clause's other two nouns —
*download* and *installation* — are not reachable by any code in this repo: an APK is installed
before a line of ours runs, and a web visit has no install step. **This closes the sign-up noun
only**, which is the one the app controls, and the §4(b) notice should not claim otherwise if it ever
comes to describe this.

---

## Problem

**§4(f), the sentence this plan is about** (cited from `docs/research/mal-api-agreement.md` finding
8, not re-fetched): the privacy policy must be **"displayed and consented to"** before **"download,
installation or sign up"**.

**The app has the mechanics and has the order wrong.** `app/onboarding/privacy.tsx` and
`privacy_consented_at` are real, and `prd/7` records them — but the gate that enforces them is in
`app/(tabs)/index.tsx` and tests `session` first:

```tsx
if (!session) return <Redirect href="/onboarding/login" />;   // line 268
…
if (!privacyConsented) return <Redirect href="/onboarding/privacy" />;   // line 283
```

So on **all three** auth paths the account exists before the notice is shown:

| Path | What exists before the notice |
|---|---|
| `continueAsGuest()` (`src/account/guestMode.ts`) | an anonymous `auth.users` row and a live session |
| email/password sign-up (`app/onboarding/account.tsx`) | an `auth.users` row, a password, a session |
| `signInWithMal()` (`src/account/malLinkRepository.ts`) | all of the above **plus** a completed MAL OAuth exchange: `mal_user_id` and both MAL tokens are already in `mal_accounts` |

**The MAL path is the sharp one**, and it is sharp in the way §3(c) made this repo care about: by the
time the notice appears, data obtained through the API is already on our server under a grant the
user gave before being told what the app does with it.

**What is right about the design, so it is not mistaken for the gap.** Every data *flow* is behind
consent — the import, the Groq call and the share link all sit after that gate, and
`getPrivacyConsentedAtOnce()` exists precisely so `buildTastePayload` refuses to build a payload
without a stamp. Nothing leaks. **It is sign-up itself that is not behind the notice, and sign-up is
the clause's own word.**

**Why it was never caught:** the mechanics satisfy the obvious reading ("is there a notice, is it
consented to, is it enforced"), and `prd/7` recorded that much as done. The clause's three nouns —
download, installation, sign up — are all *before* a session exists, which is the one place the app
had no gate at all.

---

## The difficulty, in one sentence

**`privacy_consented_at` is a `user_library_meta` column keyed to a `user_id` that does not exist
yet.** `markPrivacyConsent()` opens with `requireLibraryUserId()`, so consent given before sign-up
has nowhere to be written. Whatever this plan does, it has to hold an acceptance on the device for
the minutes or seconds before there is an account to attach it to, and then attach it.

**And the hold cannot be in memory.** On native, `signInWithMal()` hands off to an external browser
(`expo-web-browser`) and the return trip lands in `app/auth.tsx` — **a fresh mount**, as that file's
own header comment explains. React state on the login screen does not survive it. So the hold is
`AsyncStorage`, which is already in the stack (`src/account/supabaseClient.ts`,
`src/repositories/queryPersister.ts`) and already backs web through `localStorage`.

---

## Success criteria

1. **No account of any of the three kinds is created until the notice has been displayed and
   affirmatively accepted on that device.** Not linked, not implied by a tap on something else.
2. **The account's `privacy_consented_at` keeps the *earliest* acceptance.** The flush must never
   overwrite a stamp that is already there: a §4(b) answer about *when* consent was given depends on
   it being the first date and not the latest. **The clause that used to stand beside that one was
   false and is removed** (plan 49, 2026-12-02): it said the notice's own "You accepted this notice
   on this account" line depends on the date as well, and that line carries **no date** — there is
   no date formatter anywhere in `app/` or `src/`. The criterion itself is unchanged; only its
   reasoning was wrong, and the error mattered because an invisible value is one whose loss produces
   no symptom.
3. **The existing post-session gate survives as the backstop.** An account that predates this plan,
   or one signed into from a second device whose local flag is missing, still gets the notice. This
   plan adds a gate in front; it removes nothing.
4. **Unreadable or empty local storage fails toward showing the notice.** A private window, cleared
   site data or a throwing accessor must mean "ask again", never "assume consent". The safe direction
   is the one that costs a tap.
5. **The share page and the password-reset route stay ungated and unchanged.** `app/s/[slug].tsx` is
   served to someone with no account and no app, and its own notice promises "It asks the viewer for
   nothing: no login, no tracking, no record of who looked" — putting a consent gate in front of it
   would falsify that in the same month plan 32 was built to keep it true.
6. **The destination decision is a pure, tested function**, not a fourth `if` in a 1,100-line screen.
   The ordering *is* the compliance property, so it should be the thing a test can read.
7. **The notice's text does not change.** Plan 32 step 2 landed its current wording two commits ago
   and its check has not been run yet; this plan changes *when* it is shown, not what it says.

---

## Options

### A. The notice is the first screen · **recommended**
With no session and no local acceptance, the app opens on the notice. Accept records the local
timestamp and goes on to `/onboarding/login`, which is otherwise untouched. The gate in
`app/(tabs)/index.tsx` gains one branch: no session + no local acceptance → the notice; no session +
local acceptance → login.

**Why it is recommended.** It touches **no auth handler** — `signInWithMal`, `continueAsGuest` and
the email/password sign-up are not opened, and `CLAUDE.md`'s rule about flagging auth-flow changes is
satisfied by not making one. It satisfies the clause without needing to know whether a given
sign-in is a create or a find, which on the MAL path cannot be known until the exchange has already
happened. And it is the version with no grey area in it: full text, displayed, with an affirmative
act after it.

**What it costs, plainly:** the first thing a new user ever sees is a privacy notice rather than the
app. That is a real arrival cost on a screen `design_review.md` (deleted 2026-11-27 — `git show cd147a8:design_review.md`)
already calls the app's
least-designed surface. **The mitigation in scope:** the pre-session rendering leads with the
`AtLogoMark` and the app's name, so the screen does arrival *and* notice rather than replacing one
with the other.

### B. Intercept the three sign-in actions
The login screen stays the arrival surface. The first tap on any of its controls shows the notice;
accepting it then performs the action that was asked for.

**Rejected as the first move, kept as the answer if decision 1 goes the other way.** It is better UX
and worse code: three handlers across two screens become conditional, a fourth auth path added later
must remember to route through the wrapper (a test can catch that, but a test is a net, not a
design), and on `app/onboarding/account.tsx` the notice cannot be a *route* without discarding a
half-filled sign-up form — so it would have to be a dialog there and a screen elsewhere, which is two
mechanisms for one obligation.

### C. A checkbox on the login screen, with the notice one tap away
"I've read what this app stores", with a link to the full text.

**Rejected.** The clause says the policy must be **displayed** and consented to; a link is available,
not displayed. This is the industry norm and it is exactly the kind of grey area this project does
not take — the same instinct that made guardrail #6 a named risk instead of an argument. It also
buries the notice behind the one tap nobody makes.

---

## Scope

**In:**
- **A device-level acceptance record** in `AsyncStorage` — a single ISO timestamp under one key,
  written when the notice is accepted with no session. Not per-user, because there is no user; it is
  a fact about this device having displayed the notice.
- **A pure destination function**, `src/domain/`-resident and unit-tested, deciding from
  (`hasSession`, `deviceAcceptedAt`, `accountConsented`) which of four things happens: show the
  notice, go to login, flush the pending acceptance, or carry on into the app. Criterion 6.
- **The pre-session branch of `app/onboarding/privacy.tsx`.** Its header comment describes two jobs
  told apart by whether the account has consented; this adds a third — no session at all — which
  today returns a spinner forever. It renders the same text, leads with the mark and the app name,
  and its Accept writes the local record and routes to login instead of calling
  `markPrivacyConsent()`.
- **One branch in `app/(tabs)/index.tsx`'s gate**, replacing the bare `!session` redirect, plus the
  flush: when a session appears and the account has no stamp but this device has an acceptance,
  write it through `markPrivacyConsent()` **once** and carry on, rather than redirecting to the
  notice a second time.
- **Tests, with every figure derived from this document**: the destination function over all eight
  input combinations; that the flush never fires when the account already has a stamp (criterion 2);
  and a source sweep asserting the three account-creating calls are reachable only from routes that
  sit behind the new branch.

**Explicitly out:**
- **§4(f)'s policy-change half.** `privacy_consented_at` holds a timestamp with no version, so a
  changed notice is indistinguishable from the one consented to. That is the other unmet §4(f) row,
  it needs a column, and bundling it would put a migration in a plan that otherwise has none. **The
  local record deliberately does not carry a version either** — a version on the device record and
  none on the account record would be worse than neither, since it would look like the problem was
  solved.
- **Children / minimum age.** MAL §11 has three thresholds, a parental route and deletion; we have no
  age gate. The reading explicitly declined to make that call for the user and so does this.
- **The notice's wording.** Criterion 7.
- **Any schema change or migration.** Nothing is added to `supabase/migrations/`.
- **Removing or weakening the existing post-session gate.** Criterion 3.
- **Re-asking on every launch, or an expiry on the local record.** Once displayed and accepted, it
  stays accepted; re-asking is the policy-version plan's business, not this one's.
- **Gating `app/s/[slug].tsx` or `/reset-password`.** Criterion 5. Both are outside `app/(tabs)/`
  and are not touched.
- **`app/onboarding/account.tsx`'s sign-up handler.** Under option A it needs no change, because the
  only route to that screen is through a login screen that is already behind the notice. If decision
  1 picks option B, this comes back in.

---

## Constraints

- **No new dependency.** `AsyncStorage` is already imported in two modules for two different jobs.
- **A missing local record always means "show the notice".** Never the reverse. Every read is wrapped
  and a throw is treated as absent — the same rule `src/domain/persistedQueries.ts` applies to the
  persisted query cache, for the same reason: storage can come back empty in a private window, with
  cleared site data, or in a preview.
- **The flush must be conditional on the account having no stamp**, not merely on the device having
  one. `markPrivacyConsent()` upserts `now`, so an unconditional flush would clobber the original
  date on every sign-in — which is criterion 2 failing silently and irreversibly.
- **`app/auth.tsx` is a fresh mount**, so nothing may be held in React state across the native MAL
  round trip. This is the constraint that decides the storage question rather than a preference.
- **The notice is a `ScrollView` of eight sections** and is longer than a phone screen. Whatever
  renders pre-session must scroll, and its Accept button must be reachable — it is at the bottom,
  which is correct for a notice and means the user scrolls past the text to reach it.
- **The pre-session screen cannot call `usePrivacyConsent()`**, which reads through
  `useLibraryMetaFlag` and needs `session.user.id`. It must not mount that query at all.
- **`markPrivacyConsent()` keeps requiring a session.** It is not loosened to accept a null user; the
  pending-acceptance path is a separate write at a separate time.
- **Expected figures derived on paper**, per the standing rule: the destination function's table is
  written from this document before the function exists, not read back off it.

---

## Edge cases

- **Accept, then abandon sign-in.** The local record persists, so the next launch opens on login. The
  notice *was* displayed and consented to; nothing is owed.
- **Guest → real account.** Converting an anonymous user keeps the same `auth.uid()`, so the consent
  row survives the conversion untouched. Worth confirming during the step rather than assuming.
- **Sign out, sign back in.** Local record present, account stamp present: nothing is shown, nothing
  is written.
- **A second device.** The notice appears once there too, and the flush then finds a stamp already on
  the account and does nothing. This is criterion 2's live case, not a hypothetical.
- **An account created before this plan.** No local record, no account stamp on some of them: the new
  branch shows the notice pre-session, and the flush writes the stamp the old gate would have. The
  old gate is still there for the case where the local record is missing but the session is not.
- **Offline at the moment of the flush.** The write throws; the account still has no stamp; the
  existing gate redirects to the notice, where Accept writes directly and reports its own error. The
  degradation path is the behaviour that exists today, which is why the flush needs no error UI of
  its own.
- **A share link opened by someone who has never run the app.** Must see the list, not a notice.
  Criterion 5, and the reason the new branch goes in the `(tabs)` gate rather than the root layout.
- **Two tabs on web.** Both read the same `localStorage` record; the flush is idempotent because it
  is conditional on the account having no stamp. A race writes the same value twice at worst.
- **Someone who declines.** There is no decline button today and this plan does not add one: the
  notice has one action, and not taking it means not signing up, which is the clause's own shape.
  Worth naming so it is a decision rather than an omission.

---

## Open questions

1. **Option A (the notice is the first screen) or option B (the login screen stays first and the
   notice appears on the first sign-in tap)?** **Recommendation: A.** It touches no auth handler,
   needs no knowledge of whether a sign-in creates or finds an account, and has no grey area in it;
   its cost is one extra screen at the very first launch, which the mark-and-name header softens. B
   is the better arrival and the worse mechanism — two UI shapes for one obligation, and a future
   auth path that can forget to ask.
2. **Does the pre-session notice lead with the `AtLogoMark` and the app's name, as the scope assumes?**
   **Recommendation: yes** — it is three lines of JSX and it is the difference between "a privacy
   notice" and "AnimeTracker, and here is what it stores". Only applies if decision 1 is A.
3. **Is a "decline" / "not now" action wanted?** **Recommendation: no.** Declining is leaving, the
   notice is in front of sign-up rather than in front of the app's value, and a decline button that
   only closes the screen the user cannot pass is a control that does nothing. Named here because an
   unmentioned omission reads as an oversight.

---

## Implementation plan

**Step 1 — sign-off.** The three questions above; question 1 decides the shape of the work. Nothing
is written before it. **No check**: this step is a decision.

**Step 2 — the pure decision, and the device record.** The destination function with its full input
table and its tests, plus the two tiny storage helpers (read-with-fallback, write) and the pending
flush in the repository. **No screen changes in this step**, so the app behaves exactly as it does
today and the step is checkable by test alone.
**Check the user runs:** `npx jest` and `npx tsc --noEmit` — both clean, and the new suite's names
read as the table in this document (including the case that must never fire: a device record plus an
account stamp writes nothing). Then `npx expo start --web` and sign in as you do today: **nothing
about the flow has changed yet.** **Failure** is any change in behaviour at this step, or a test whose
expected value was read off the implementation rather than this document.

**Step 3 — the gate and the pre-session notice.** The new branch in `app/(tabs)/index.tsx`, the
third job in `app/onboarding/privacy.tsx`, and the flush wired in.
**Check the user runs:** on a local dev server (`npx expo start --web`), in a **private window** so
there is no session and no stored record: the app opens on the notice, leading with the mark and the
name, scrollable, with one action. Accept → the login screen. Sign in with MyAnimeList, and then
open **Account → "What this app stores"**: it says you accepted it, and the date is today. Sign out,
sign in again: **no notice, and that date is unchanged** — that last part is the one worth being
careful about, since a clobbered date is invisible on the screen that reports it. Then open a
**share link** in another private window: the list, no notice, no gate. Then the Android emulator,
fresh install, once through "Continue without an account".
**Failure** is an account that exists before the notice was accepted on any of the three paths, a
consent date that moves on a later sign-in, a notice shown to a share-page viewer, a notice that
cannot be scrolled to its button, or a private window that skips the notice because storage came back
empty.
