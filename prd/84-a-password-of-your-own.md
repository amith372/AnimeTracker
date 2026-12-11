# prd/84 — a password of your own

**Status: SIGNED OFF 2026-12-11, every question as recommended.** Claims check letter **`CC`**.
q1 = **(c) accept and warn** — the email change is allowed, with a warning at the point of change
that MyAnimeList sign-in may create a separate account afterwards and that email/password is now the
way in. **(b) was declined outright**, as recommended, because a durable "created from MAL id N"
record outside `mal_accounts` is a new category of MAL-obtained user data on the server and so a
guardrail-#6 decision with a disclosure obligation attached, for a narrow edge case. q2 = **two
separate actions**, so the only risky operation sits behind its own button and its own warning.
q4 = **move the predicate** to its own module.

**q3 is ANSWERED AND IT WAS THE ONE FACT THE REPO DID NOT HOLD: "Confirm email" is OFF on the live
project.** So `updateUser({ email })` lands in `email` immediately, `new_email` stays empty, nothing
is parked pending a link that could never be delivered, and the email half of this feature is
buildable as written. **That fact is now recorded in `docs/setup.md`** rather than left in this PRD,
which is deleted when the plan lands — it governs `signUpWithEmail`'s `needsConfirmation` branch too,
and nothing in the repo had it written down anywhere.
Written 2026-12-11, at your instruction ("do the email/password work"), from the second half of your
external review.

**Why this is a PRD and not a fix.** `CLAUDE.md` requires one for a feature the plan does not
already describe, and requires explicit sign-off before touching the auth flow specifically. This
does both. It also has **four questions whose answers change the code**, one of which is a silent
duplicate-account bug that nothing in the review anticipated — §"Open questions" q1.

---

## Problem

**An account created by "Continue with MyAnimeList" has no password, so signing in anywhere else
means a full MAL OAuth round trip through MAL's consent screen, every time.** Your words. The
account is real and permanent — it owns a library — but its only credential is held by MyAnimeList.

`mal-oauth-callback` creates it with a synthetic address derived from the MAL id:

```ts
`mal-${malUserId}@mal-users.animetracker.app`   // mal-oauth-callback's malAccountEmail
```

created with `email_confirm: true` **at a domain this project does not own**, so nothing can ever be
delivered to it — which also means **password reset is structurally impossible** for such an
account today, not merely unavailable.

### Four things found in the code while writing this, each of which changes the shape

**1. The synthetic address is already on screen, and it is the exact string the app works to hide
elsewhere.** `app/onboarding/account.tsx`:453 renders `session.user.email` verbatim under "Signed in
as", so a MAL account reads **"Signed in as mal-123456@mal-users.animetracker.app"**. Meanwhile
`src/domain/displayName.ts` carries a regex whose only job is to keep that same string out of the
greeting, its comment saying *"'Welcome mal-123456' is worse than no name at all, and it is the
exact failure this feature exists to avoid."* The greeting is protected; the account screen is not.
**This is a one-line defect sitting inside the feature's own surface**, so it is in scope.

**2. ⚠️ Reusing `signUpWithEmail` would orphan the library, silently.** It branches on
`session?.user.is_anonymous` — the guest-conversion path — and **a MAL account is not anonymous**, so
it falls through to `supabase.auth.signUp()`, which mints a **new** `auth.uid()`. Every `series`,
`series_entries`, `user_library_meta` and `mal_accounts` row stays keyed to the old one. The user
would appear to succeed, be signed in to an empty account, and have no obvious way back. **The
existing helper must not be called for this**; it needs a third branch or a sibling.

**3. A password alone is sufficient, and that is the cheapest safe version of this feature.** The
synthetic address is a real, confirmed value in `auth.users.email`, so
`signInWithPassword({ email: 'mal-123456@mal-users.animetracker.app', password })` **would work the
moment a password exists** — no email change, no confirmation, nothing to deliver. A real email is
still worth having (it is legible, and it is the only thing that makes reset possible), but it is a
**separable, lower-risk second step** rather than a precondition. That split is what q2 asks about.

**4. ⚠️ There is already a sentence on the login screen that this feature makes FALSE.**
`app/onboarding/account.tsx`'s `MalAccountHint` tells every signed-out visitor:

> Signed in with MyAnimeList? Use Continue with MyAnimeList — those accounts have no password.

After this feature, some of them do. **And it cannot simply be made conditional**: its own comment
records that it is *"shown always, never conditionally"* precisely so that it cannot answer whether
a typed address belongs to a MAL account — the enumeration question the password-reset copy (D4) was
written to refuse. So the rewrite has to stay unconditional *and* stop asserting something untrue,
which is a copy change with a constraint on it rather than a word swap. **Something like** "Signed
in with MyAnimeList? Use Continue with MyAnimeList, or your password if you have set one." —
unconditional, true in both cases, and it still tells an attacker nothing. Exact wording is yours.

---

## Success criteria

1. A MAL-created account can be given a password, and can then sign in with a password on a device
   or browser that has never seen MAL's consent screen.
2. The library is the same library afterwards — same `auth.uid()`, same rows. Nothing is orphaned.
3. The user can set a real email address, after which reset becomes possible.
4. An account that already has a real email/password is unaffected, and so is a guest. The new
   surface appears only for the account class that needs it.
5. The account screen never shows the synthetic address **as the account's identity**.
   **⚠️ REFINED WHILE BUILDING, 2026-12-11, and the original wording was "never shows the synthetic
   address to a person" — which the implementation proved impossible to keep.** Until the user
   changes their address, the synthetic one **is** the username they type to sign in, so a "Set a
   password" flow that hid it would hand them a password and no username, defeating the whole point
   of finding 3. What this criterion is actually about is the address reading as the account's
   *name* — the "Welcome mal-123456" failure `displayName.ts` carries a regex to prevent. So: it is
   gone from the "Signed in as" line, and shown exactly once, labelled as the thing you sign in
   with. `__tests__/malAccountPassword.test.ts` pins both halves — one raw print, and not in the
   identity line.
6. MAL linking and MAL sign-in still work for the account afterwards — see q1, which is where this
   criterion gets interesting.

---

## Scope

### In

- A "Set a password" / "Add an email and password" surface on the account screen, for MAL-created
  accounts only.
- A repository function that is **not** `signUpWithEmail` and cannot take its `signUp` branch.
- Exporting (or re-siting) the synthetic-address predicate so both the greeting and the account
  screen use one definition.
- Fixing the "Signed in as" line for this account class.
- **Rewording `MalAccountHint`** so the login screen stops asserting these accounts have no
  password, while staying unconditional (finding 4).

### Out, explicitly

- **Any change to the guest-conversion path.** `signUpWithEmail`'s anonymous branch is correct and
  well-commented; this adds a path beside it.
- **Removing or weakening MAL sign-in.** It stays exactly as it is, for everyone.
- **Changing the synthetic address scheme**, or acquiring the `mal-users.animetracker.app` domain.
- **Email change for ordinary accounts.** This is about an account class with no usable credential,
  not a general account-settings feature.
- **Any new server-side storage.** Nothing here adds a column, a table or a MAL field — so
  `CLAUDE.md` guardrail #6 and §3(c) are untouched, and this needs no new disclosure.

---

## Open questions

**q1 — ⚠️ changing the email destroys MAL sign-in's second recovery key, and can silently create a
duplicate account. This is the one I most need an answer on, and it was in nobody's list.**

`mal-oauth-callback`'s sign-in variant resolves "which account is this MAL identity" by two keys, in
order: the `mal_accounts` row, then **`findUserIdByEmail(malAccountEmail(me.id))`** — the synthetic
address. The second key exists because `mal_refresh_token_if_needed` deletes the `mal_accounts` row
when MAL refuses a refresh token, and MAL's refresh tokens last a month, so any account left alone
for a month reaches that path. Plan 52 added the address as the way back, and its comment is explicit
that the account would otherwise become *"unreachable by the only credential it has"*.

**If the user changes their email, that second key no longer matches.** Then, if the `mal_accounts`
row is later deleted by a refused refresh, the next "Continue with MyAnimeList" finds **neither**
key, falls through to `createUser(malAccountEmail(id))` — and **creates a second, empty account**,
while the library sits on the first. Not a lockout (they now have email/password, which is the whole
point of the feature) but a confusing duplicate, and the user would reasonably read it as data loss.

Three candidate answers:

- **(a) Set a password but never change the email.** The synthetic address stays as the login
  identifier. Zero risk to q1, criterion 1 and 2 fully met — but criterion 3 is not: reset stays
  impossible, and the user types an ugly address to log in. It also leaves finding 1 needing a
  cosmetic fix rather than a real one.
- **(b) Allow the email change, and make the MAL id the first-class key it already half is.** Add
  `mal_user_id` to the sign-in resolution as a *third* key — except it is already the *first* key
  (via `mal_accounts`), and the case that breaks is exactly when that row is gone. So this means
  keeping a durable record of "this account was created from MAL id N" outside `mal_accounts`, which
  is **a new category of MAL-obtained user data on the server** and therefore a guardrail-#6
  decision that goes back to you, not a judgement call. **I do not recommend this.**
- **(c) Allow the email change, accept the duplicate-account risk, and defuse it in the UI.** Warn
  at the point of change that MyAnimeList sign-in may create a separate account afterwards and that
  email/password becomes their way in. Optionally keep the synthetic address recoverable by showing
  it once. Cheap, honest, and the risk only bites in a narrow sequence (email changed, then a month
  away, then MAL sign-in used instead of the password they just set).

**Recommendation: (c), with (a) as the safe fallback if you would rather not carry the risk at all.**
(c) meets every criterion, and the sequence it exposes requires the user to ignore the credential
they just created. **But it is a known-risk acceptance, so it is yours.**

**q2 — one step or two?** Either a single "Add an email and password" form that does both at once, or
"Set a password" first (immediate, zero-risk, makes the account reachable) with "Change your email"
as a separate, warned action. **Recommendation: two**, because finding 3 means the password alone
already satisfies criteria 1 and 2, and it keeps the only risky operation behind its own button with
its own warning. One form means the warning attaches to the thing a user most wants to do.

**q3 — what is the Supabase project's "Confirm email" setting, and I cannot read it from here.**
Nothing in the repo records it; `accountRepository.ts` is written to handle both, reading
`needsConfirmation` off the response. You answered **no confirmation** for this feature — but that
is a **project-level setting that also governs ordinary sign-ups**, so "no confirmation" either
means it is already off (nothing to do) or means turning it off for everyone. With it **on**,
`updateUser({ email })` parks the address in `new_email` until a link is clicked, and the change
simply does not take. **Please check Authentication → Sign In / Providers → "Confirm email" in the
dashboard and tell me which it is.** If it is on and you want it left on, q1(a) becomes the only
workable answer and the email half of this feature is deferred.

**q4 — where does the predicate live?** `SYNTHETIC_MAL_EMAIL` is a module-private `const` in
`src/domain/displayName.ts`. Either export it from there, or move it to a small
`src/domain/malAccountEmail.ts` that both the greeting and the account screen import.
**Recommendation: move it**, with a named predicate (`isSyntheticMalEmail`) — `displayName.ts` is
about greeting resolution and the account screen has no business importing from it, which is the
kind of dependency that gets a regex copy-pasted instead.

---

## Edge cases

1. **The chosen email already belongs to another account.** `updateUser` answers an error; it must
   reach the user as a sentence, not a swallowed failure. This is the most likely real-world
   rejection and the screen's existing `message` state is the right home for it.
2. **The user sets a password, then links MAL.** Unaffected — linking keys on the session, not the
   address.
3. **An ordinary email/password account.** The new surface must not appear at all (criterion 4),
   which is what the predicate decides.
4. **A guest.** Already has `signUpWithEmail`'s anonymous branch, which is correct and out of scope.
   The predicate is false for a guest (no email at all), so there is no overlap.
5. **A password that Supabase rejects as too short.** Existing behaviour on the sign-up form; the
   same error path applies and nothing new is needed.
6. **The account screen's "Signed in as" with a pending email change** (if q3 turns out to be "on").
   `new_email` is set and `email` is still synthetic — so the line must not claim the new address
   has taken effect.
7. **A MAL-account user who has NOT set a password**, reading the reworded hint. It must still
   point them at "Continue with MyAnimeList" as clearly as it does today — the rewrite must not
   make the common case vaguer in order to accommodate the new one.
8. **MAL sign-in used again after a password is set, with the `mal_accounts` row intact.** Resolves
   by the first key, lands on the same account. Fine, and worth stating because it is the common
   case q1's worry does *not* apply to.

---

## Implementation plan

Written on the assumption that q1 resolves to **(c)**, q2 to **two steps**, q3 to **already off**,
and q4 to **move the predicate**. If any of those moves, the step list is re-cut before any code.

1. **`src/domain/malAccountEmail.ts`** — move the regex, export `isSyntheticMalEmail`, re-point
   `displayName.ts` at it. Its own test; `displayName`'s existing tests must stay green unchanged,
   which is what proves the move was a move.
2. **`setAccountPassword(password)` in `accountRepository.ts`** — `updateUser({ password })` only,
   with a header stating in full why it is not `signUpWithEmail` (finding 2) and a test asserting it
   cannot reach `signUp`.
3. **`changeAccountEmail(email)`** — `updateUser({ email })`, returning whether the change is
   pending so the screen cannot claim an unconfirmed address has taken effect (edge case 6).
4. **The account screen's new section**, shown only when `isSyntheticMalEmail(session.user.email)`:
   "Signed in with MyAnimeList" instead of the raw address (criterion 5 / finding 1), a password
   field with its own button, and a separate email field with q1(c)'s warning.
5. **`MalAccountHint`'s wording** (finding 4), with the unconditional property preserved. Its
   **⚠️ No test pins the sentence, which is the problem rather than the relief.**
   `__tests__/credentialFields.test.ts`:152-154 pins the component's *placement* — two call sites,
   one definition — and says nothing about its words, so **the false sentence could ship green**.
   So this step adds that assertion as well as changing the copy: the unconditional property is the
   thing worth holding, and it is currently held by a comment alone. **Deliberately a separate step
   from step 4**, because a copy change constrained by an enumeration concern deserves its own diff.
6. **Tests** — the predicate, the two repository functions, a source-shape assertion that the new
   section is gated on the predicate, and that `signUpWithEmail` is not called from it.
7. **Check `CC`** — set a password on your MAL account, sign out, sign in with it on web; then the
   email half; then confirm an ordinary account and a guest see no new surface.

**Nothing in steps 1-6 touches the server.** No migration, no Edge Function, no new stored field —
so this plan's check needs a client deploy and nothing else, like plan 82's.
