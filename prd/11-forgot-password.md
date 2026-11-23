# prd/11-forgot-password.md — the path back into an account

**Plan 21.** Asked for 2026-10-20, found by the design review. It touches the auth flow, which
`CLAUDE.md` names as a flag-before-you-change area, so nothing was built until it was signed off.
**Signed off 2026-11-07** — all three questions as recommended — and **all four steps built the
same day**. What remains is not code: **gate lines 34 and 35, and a clause on gate line 25**, none
of them run. This file stays until they clear, and goes when they do.

---

## The problem

There is no password reset anywhere in the app. Verified again while writing this: zero hits for
`resetPasswordForEmail`, "forgot", or any equivalent across `src/` and `app/`.
`app/onboarding/account.tsx` offers Log in and Create account and nothing else, on both the
signed-out branch and the guest branch.

So an email/password account with a forgotten password is **unrecoverable**, and because every row
in the library is scoped by RLS to that `auth.uid()`, the library goes with the password. There is
no support channel and no admin surface — the only recovery available today is "create another
account and import again", which a user who never linked MyAnimeList cannot do at all.

This is not a defect in something that was built; it is a path that was never built.

## Success criteria

1. A user who has forgotten their password can set a new one and log in with it, without help.
2. The app never reveals whether an email address has an account. Supabase deliberately does not
   distinguish, and neither do we — the same sentence is shown either way.
3. It works for the web deploy **and** for a phone, with one code path and no platform-split
   redirect to maintain (see D2).
4. A guest and a MAL-only account are told what to do instead, without being told whether the
   address they typed exists.
5. A reset link that is expired, already used, or forged lands on a readable screen with a way to
   ask for another — never a white screen, never a half-signed-in state.
6. Nothing new is stored. No reset tokens, no attempt counters, no record of who asked: Supabase
   Auth owns the whole mechanism, and this app adds no table and no Edge Function.

## Out of scope, explicitly

- **Changing a password while signed in.** That is `updateUser` from a settings surface, and a
  different screen's worth of decisions.
- **Changing or adding an email address**, including giving a MAL-only account a real one. Both are
  real gaps; both are their own plan.
- **Magic links / OTP sign-in** as an alternative to passwords at all.
- **Account recovery for a guest.** An anonymous session has no credential by construction; the
  honest answer is the conversion path that already exists, and this PRD only has to *say* so.
- **Any rate limiting of our own.** Supabase's email limits are the limit; we surface the 429.

## Constraints the design has to live inside

- **`supabase-js` 2.112.2 runs `flowType: 'implicit'`** (its default, read out of
  `auth-js/dist/main/lib/constants.js`, not recalled) and this app sets **`detectSessionInUrl:
  false`** (`src/account/supabaseClient.ts`). So a recovery link arrives with its tokens in the URL
  **fragment** — `#access_token=…&refresh_token=…&type=recovery` — and nothing consumes it unless we
  write that code. A fragment is also invisible to `useLocalSearchParams`, which reads the query
  string only.
- **A reset link is a credential.** Everything `supabase/functions/_shared/oauthOrigin.ts` argues
  about never handing a handoff code to a routable host applies here with the same force. The
  mechanism differs — Supabase's own **Redirect URLs allowlist**, a dashboard setting, is what
  guards `redirect_to`, not our allowlist — so the rule becomes: that list gets `SITE_URL` and
  loopback, and never a wildcard host.
- **A MAL-created account's email is synthetic.** `mal-oauth-callback:137` mints
  `mal-<malUserId>@mal-users.animetracker.app`, because MAL's API never exposes an email. A real
  address will therefore never match such an account, and no mail can reach that domain.
- **The landing screen is reached with no session**, like `app/s/[slug].tsx`: it must sit outside
  `app/(tabs)/`, or the Library's login gate bounces the user to the screen they cannot get past.
  Step 7's root error boundary already covers it.
- **No new secret and no new Edge Function.** `resetPasswordForEmail` is a client call against the
  anon key the client already holds.

## Decisions

### D1 — Where the entry point sits

**Recommended: on the email/password form, both places it renders** — the signed-out branch and the
guest branch of `app/onboarding/account.tsx` — as a text link under the password field, through one
shared piece so the two cannot drift. **Not** on `app/onboarding/login.tsx`: that screen has no
email field at all, and its job is the three ways *in*. It already routes to the account screen,
which is where the password lives.

The guest branch gets it for the same reason it already carries "Log in to an existing account": a
guest who owns an account and has forgotten its password is exactly the person stuck there.

### D2 — What the redirect target is, per platform

**Recommended: one target for every platform — `SITE_URL` + `/reset-password`**, the web app's own
origin. That is the pattern `mal-oauth-callback` already established (redirect to a page we own
rather than execute anything on Supabase's domain) and what the `SITE_URL` /
`EXPO_PUBLIC_SITE_URL` pair exists for. On a phone the link opens in the device browser, the new
password is set there, and the user returns to the app and logs in with it.

The alternative — `animetracker://reset-password` on native, mirroring §1's OAuth split — costs a
second code path, and under the implicit flow it means parsing a URL *fragment* out of a deep link
by hand (`Linking.useURL()`, not the router's params) on the one flow where getting it wrong means a
half-applied credential change. The web page is the same number of taps for the user and one code
path for us.

**What this needs from you, once:** the Supabase dashboard's **Auth → URL Configuration → Redirect
URLs** must list `https://animetracker-btpk.onrender.com/reset-password` and, for development,
`http://localhost:8081/reset-password`. Without it Supabase refuses the `redirect_to` and falls back
to the site URL, landing the user on the Library's login gate with a fragment nothing reads.

### D3 — What a guest, and a MAL-only account, sees

**Recommended: the same neutral sentence as everyone else, plus one standing line of help that is
true regardless of what was typed.** Under the form: *"Signed in with MyAnimeList? Use Continue with
MyAnimeList — those accounts have no password."* Shown always, so it reveals nothing about the
address in the field.

A guest gets the conversion copy already on that branch; this PRD adds nothing for them.

### D4 — What it says when the email is not registered

**Recommended: never distinguish.** One sentence on success, whatever the server did: *"If that
email has an account, a reset link is on its way. Check your spam folder too."* Supabase's
`resetPasswordForEmail` returns success for an unknown address by design, and telling the user
otherwise would turn this screen into an account-existence oracle — the app's own posture (an
unguessable share slug, RLS everywhere, a share page that cannot say whether a slug was ever real)
is built on not having one of those.

The one error we *do* surface is the rate limit (HTTP 429), because "wait a minute and try again" is
actionable, where silence there reads as a broken button.

### D5 — What the landing screen does, step by step

1. Reads the fragment off `window.location.hash` — `access_token`, `refresh_token`, `type`, and
   Supabase's own `error_description` when the link is dead.
2. A `type` that is not `recovery`, a missing token, or an `error_description` → the dead-link
   state: one sentence, and a way back to the form to ask for another.
3. `supabase.auth.setSession({ access_token, refresh_token })`. This is a real session, which is
   why step 5 matters.
4. One password field — with the visibility toggle step 10 is adding, and
   `autoComplete="new-password"` — then `supabase.auth.updateUser({ password })`.
5. On success: **sign out**, then one sentence and a link to the login screen. Leaving the recovery
   session signed in would drop the user into the Library straight from a link in an email, which is
   not what they asked for and not a state they can tell apart from a normal login.

### D6 — Password rules

**Recommended: state the rule, and let Supabase enforce it.** The project's minimum is Supabase's
default of 6 characters; the screen says so under the field rather than failing after submit. No
second "confirm password" field — that is the visibility toggle's job, and the toggle lands in step
10 anyway.

## Edge cases to check at the step, not after

- **A link opened twice.** The second use is dead; that state must read as "ask for another", not as
  a failure the user caused.
- **A link opened on a different device from the one that asked.** Fine under the implicit flow —
  there is no code verifier to be missing. Worth writing down because it is exactly what *would*
  break under PKCE, so a later flow change would break it silently.
- **A reset asked for while signed in as someone else, or as a guest.** D5's sign-out is what keeps
  those from colliding — and the guest case ends a session that cannot be returned to, so that
  branch's existing warning has to be in front of them before the email is sent.
- **The web deploy and `SITE_URL` disagreeing** (a renamed Render site). The mail still sends and
  the link lands nowhere useful. Nothing in the app can detect it; it goes in `CLAUDE.md`'s
  Setup/secrets beside the existing `SITE_URL` paragraph.
- **A native user with no reachable web deploy.** Then there is no reset at all — one more reason
  the web origin is a configured secret rather than a guess.

## Open questions for sign-off · **all three signed off 2026-11-07, each as recommended**

1. **D2 — one web target for every platform, or the native deep-link split?** ✅ **One web
   target**, as recommended. It is the shape of the whole feature, so this is the question that
   mattered. D2 stands as written; `buildResetUrl` in `src/domain/appUrl.ts` is the whole of it,
   and there is no platform branch anywhere in the feature.
2. **Does the Redirect URLs list get `http://localhost:8081/reset-password` too?** ✅ **Yes —
   loopback only, never a wildcard**, as recommended. Both strings are pinned in
   `__tests__/appUrl.test.ts` so a route rename cannot silently diverge from the dashboard list
   that nothing in code can read.
3. **D5 step 5 — sign out after a successful change, or land the user in the Library?** ✅ **Sign
   out**, as recommended. D5 stands as written; it is step 3's to implement.

## Implementation plan

**Step 1 — the ask.** · **done 2026-11-07 — `tsc --noEmit` clean, 830 tests pass (811 + 19 new)
over 60 suites. Its check is below and is NOT yet run: it needs the Supabase dashboard.**

`requestPasswordReset(email)` in `src/account/accountRepository.ts`:
`resetPasswordForEmail(email.trim(), { redirectTo: resetRedirectUrl() })`. Returns D4's neutral
sentence (`RESET_REQUESTED_MESSAGE`, exported so the screen and the test name one string) for every
outcome but two, both of which are about the request never having been made rather than about the
address: a **429**, where Supabase's own message names the actual wait, and **no origin at all**.

**"Shared rather than re-invented" turned out to be two moves, not one**, because the two-source
rule and the URL rule are owned by different layers:

- **`src/repositories/siteOrigin.ts`** — `siteOrigin()` *moved* out of `ShareRepository.ts`, not
  copied. It reads `process.env`, `Platform.OS` and `window`, so it cannot live in `src/domain/`;
  `errorMessage.ts` is the precedent for a cross-cutting module living in `repositories/` and being
  imported from `src/account/`.
- **`src/domain/appUrl.ts`** — the pure half: `normalizeOrigin`, `buildAppUrl`,
  `RESET_PASSWORD_PATH` and `buildResetUrl`. `buildShareUrl` now delegates its trailing-slash
  stripping here, so **the share link and the reset link cannot disagree about an origin**, which
  two private copies eventually would. The empty-slug guard stayed in `shareLink.ts`, being the one
  part that is about a slug rather than an origin.

**No origin is a refusal, not a fallback**, which is the one decision step 1 made that the PRD had
only implied. A missing `redirect_to` makes Supabase fall back to the project's Site URL, landing
the user on the Library's login gate holding a fragment nothing reads — so a native build with
`EXPO_PUBLIC_SITE_URL` unset says it cannot send the link. That is the edge cases' "a native user
with no reachable web deploy → then there is no reset at all", made explicit.

**Check (yours — it needs the Supabase dashboard, which no test can read).** Open **Auth → URL
Configuration → Redirect URLs** and confirm it lists **both** of these, character for character:
`https://animetracker-btpk.onrender.com/reset-password` and
`http://localhost:8081/reset-password`. Add them if absent — this is q2's answer, and step 3's
check cannot pass without it. Then `npx jest __tests__/appUrl.test.ts`, which pins those same two
strings. **Failure looks like** either entry missing, a trailing slash on either one, a **wildcard**
host anywhere in that list (never, per q2 and `oauthOrigin.ts`'s standing line), or the test
disagreeing with the dashboard — in which case the dashboard is right about what Supabase will
accept and the route constant is what must move.

**Step 2 — the entry point.** · **done 2026-11-07 — `tsc --noEmit` clean, 835 tests pass (830 + 5
new). Its check is folded into gate line 25, which already opens this screen, and is NOT yet run.**

Two shared fragments in `app/onboarding/account.tsx`, beside the `PasswordField` and
`CredentialsHint` that already exist for the same reason — a thing rendered on two branches is
written once or the branches drift:

- **`ForgotPasswordLink`**, directly under the password field on the signed-out **and** guest
  branches (D1). Not on the signed-in branch, which has no password field and whose version of this
  is out of scope.
- **`MalAccountHint`** (D3), under the form on both branches, **unconditionally**.

Three decisions step 2 made that D1-D4 left open:

1. **The link is never disabled for an empty email.** A disabled text link reads as broken rather
   than as conditional, and a reason line of its own would sit beside `CredentialsHint`'s saying
   the same thing while both are showing on arrival. The precondition is answered on press
   instead — "Enter your email above, then ask for the reset link again." — in the message slot
   every other outcome on this screen already uses. `busy` still disables it, like everything else
   here.
2. **D3's line renders on the guest branch too.** D3 says "shown always" of the *address* (it must
   not depend on what was typed) and adds nothing else for a guest, which reads as signed-out-only.
   It is on both, because the line is not about being a guest: it is about an account whose
   identity came from MAL, and a guest who owns one can try to log into it from that branch exactly
   as a signed-out visitor can — the same reasoning D1 gives for putting the link there.
3. **It reuses `styles.button`** rather than a compact variant, so it adds no thirteenth
   touch-target site to `DESIGN.md`'s Touch-Target Rule and its test.

**Five tests, in `__tests__/credentialFields.test.ts`** rather than a new file — that file already
reads this screen as source, for the same reason. The load-bearing one is **that the MAL hint is
never wrapped in a condition**: a sentence shown only when the typed address matches something is
precisely the account-existence oracle success criterion 2 forbids, and a guard reads entirely
reasonable in a diff. **Confirmed by introducing one** (`{email.includes('@') && …}`) and watching
the test fail, then reverting — a guard test that has never failed proves nothing. Two more pin
that the success sentence is the repository's constant and not a literal retyped here, and that
neither file contains any wording that would distinguish a registered address from an unregistered
one.

**Check:** folded into **gate line 25**, which already sends you to this screen for plan 28 step
10's clauses — the standing rule for a check that visits a page the gate visits already.

**Step 3 — the landing screen.** · **done 2026-11-07 — `tsc --noEmit` clean, 861 tests pass
(835 + 26 new) over 62 suites, `npx expo export --platform web` clean. Its check is the real one
below and is NOT yet run; it cannot pass until gate line 34 is ticked.**

`app/reset-password.tsx`, outside `(tabs)/`, `headerShown: false`, doing D5's five steps in four
states — working, dead link, the form, done. The fragment read is `src/domain/recoveryLink.ts`'s
`parseRecoveryFragment`, pure and unit-tested, because it is the one part of this flow whose
failure paths cannot be reached without a real inbox.

**Two extractions it forced, both of which an existing guard demanded rather than taste:**

- **`src/components/PasswordField.tsx`.** `__tests__/credentialFields.test.ts` asserts that exactly
  one file in the tree contains `secureTextEntry`, written in plan 28 step 10 precisely so a later
  surface could not hand-roll a field missing one of the four password-manager attributes. **It
  fired the first time a third surface wanted one**, which is the test working. The component gains
  a required `purpose: 'either' | 'new'` — required, not defaulted, because the account screen's
  `'either'` is a reasoned choice (one field serves Create account *and* Log in) and a new call
  site must not inherit it by saying nothing. The reset screen passes `'new'`, which is what makes
  a manager offer to *update* the stored entry rather than add a second.
- **`src/hooks/useNoIndex.ts`**, moved out of `app/s/[slug].tsx`. Two hand-rolled copies of a
  security-relevant meta tag is plan 30's through-line exactly — a fix landing on one of two
  adjacent sites. `public/robots.txt` also gains `Disallow: /reset-password`, for a sharper reason
  than the share links above it: a recovery URL carries a live access **and** refresh token in its
  own fragment, and while a fragment never reaches a server, the page it lands on can be indexed.

**26 tests.** 15 over `parseRecoveryFragment` (every dead-link shape written from the fragment
Supabase's implicit flow produces — expired, reused, wrong `type`, one token, empty token, no
fragment, which is also the native case), 9 over the screen as source, and 2 more in
`credentialFields`. The load-bearing one is that **the sign-out runs before the done state is
shown**: a sign-out after the flip would put that screen on display with a live recovery session
attached, and D5 step 5 is the whole reason it exists. **Confirmed by reordering the two lines and
watching the test fail**, then reverting.

**Check (yours — this is the feature's real one, and it needs gate line 34 ticked first).** On the
**deployed web app**: press "Forgot your password?", follow the link from the email, set a new
password, then log in with it **on the phone**. Then, in the same sitting, three failure paths that
cost nothing once the mail is in hand: **open the same link a second time** (it must read as "ask
for a new one", not as something you broke, and the button must reach the account screen), **edit
one character of the token in the URL** and load it (same dead-link screen, never a white one), and
**confirm you are signed out** after the change rather than landing in the Library.
**Failure looks like** a white screen, a link that lands on the login gate (that is gate line 34
not ticked, not this step), a password that does not take, a session left signed in afterwards, or
a second use of the link reading as an error you caused.

**Step 4 — the words and the wiring.** · **done 2026-11-07 — documentation only; no app code changed, so `tsc --noEmit` and the 861 tests are unmoved. Its check folds into gate line 34.**

`CLAUDE.md` gained two paragraphs and one correction:

- **Feature specs §1 gained a `Password reset` bullet**, placed after the MAL-link bullet and before the MAL OAuth mechanics, so the account model stays described in one place. It names the route, `buildResetUrl` over `siteOrigin`, **one web target on every platform** (explicitly contrasted with the native/web split in the bullet below it, which is the thing a reader would otherwise assume applies here too), the fragment read and *why* a fragment needs reading at all, the sign-out, and both halves of criterion 2 — the single neutral sentence and the unconditional MAL hint.
- **Setup/secrets gained the Redirect URLs requirement**, after the `SITE_URL` secret paragraph so the origin-shaped settings sit together. It states both strings, the no-trailing-slash and never-a-wildcard rules with `oauthOrigin.ts` as the precedent, and the failure mode that makes this worth writing down: Supabase *refuses* an unlisted `redirect_to` and falls back to the Site URL, so a missing entry presents as a broken feature rather than as a misconfiguration. It also says which side wins when the dashboard and `__tests__/appUrl.test.ts` disagree.
- **One correction step 1 had left behind**: that same paragraph still credited `siteOrigin()` to `ShareRepository.ts`, which is where it lived until step 1 moved it. It now names `src/repositories/siteOrigin.ts` and says what moved it.

**Check:** folded into **gate line 34**, which already sends you to the Redirect URLs list and now has a copy of the two strings in the repo to read it against. Nothing here can fail at runtime; what it can be is *wrong*, and the dashboard is the only thing that can say so.

**What this step deliberately did not do:** add `app/reset-password.tsx`, `src/hooks/` or `src/components/PasswordField.tsx` to `CLAUDE.md`'s Package layout. That block is already a sketch rather than a listing — `app/s/[slug].tsx` and `app/oauth-complete.tsx` are absent from it too — and making it complete for one feature would leave it misleadingly complete-looking everywhere else. §1's bullet names every new file instead.

**One debt, payable when this PRD is deleted:** `SPECS.md` §1 now cites `prd/11-forgot-password.md`. The standing rule deletes this file once its last step *clears*, so whoever ticks gate lines 34 and 35 must also turn that citation into the commits that built it — exactly what §9 says of plan 4's deleted PRD. `prd/2-public-share.md` was the same mistake made once already, and it was **bigger than this file said**: eleven files pointed at it, not just `public/robots.txt`. All eleven were re-pointed 2026-11-23 — at `SPECS.md` §9 for the eight that cited it only as provenance, and with `git show 6c9bd9f:prd/2-public-share.md` behind the two that cite its Constraints section and a numbered criterion. **So the warning here is not "remember to fix robots.txt", it is "grep before asserting the count".** Recorded on gate line 35 too, which is where it will be read.

**Each step ends with a check you run.** Step 3's is the real one: ask for a reset on the deployed
web app, follow the link from the email, set a new password, and log in with it on the phone.
Failure: a white screen, a link that lands on the login gate, a password that does not take, or a
session left signed in afterwards.
