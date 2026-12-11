# prd/80 — the link nobody asked for

**Status: SIGNED OFF 2026-12-11, every question as recommended.** q1 = **(a) + (c)** — refuse at
finalize when the MAL identity already belongs to another account, and accept the documented
residual risk for a first-time victim, with **(b) written down as the real fix if this app ever has
users who are not the developer**, because (b) costs the guardrail-#6 reversal of putting a MAL
identity field back in the UI and a personal app does not need to pay it. q2 = **sign-in keeps the
handoff shape** and gets no pending table. q3 = **no**, existing links are not invalidated. q4 =
**the brief broken-link window is accepted** rather than teaching the callback two shapes for one
release — the app has one user, who controls when they link, so the window costs nobody anything and
a dual-shape callback is credential-path complexity with a real chance of being left in place.

**⚠️ The residual risk q1(c) accepts, stated once in plain terms so it is not discovered later:**
an attacker who sends their own authorize URL to someone who has **never linked MAL in this app**
can still capture that person's MAL tokens onto the attacker's account. (a) catches only the
already-linked case. This is accepted knowingly, for a single-developer personal app, and it is the
first thing to revisit if that ever stops being true.

**Status: AWAITING SIGN-OFF.** No code until this is signed. Claims check letter **`BZ`** — `BY` went to this plan's four landed fix steps, which have a runnable body; this one is a letter claimed by an unsigned plan, the precedent `BK`, `BM` and `BN` set.

Plan 80 steps 1, 2, 3 and 4 (the atomic claims, the refresh classification, the taste-profile
ceiling and the library paging) landed 2026-12-10 and are **not** this document's subject — they
needed no PRD, being fixes. This PRD is step 5 alone, which touches the auth flow and therefore
needs explicit sign-off (`CLAUDE.md`, "Flag major changes before making them").

---

## Problem

**The MAL OAuth flow is not bound to the browser that started it, so one user can cause another
user's MyAnimeList tokens to be stored on their own account.**

The concrete sequence, all of it available today:

1. The attacker signs in to AnimeTracker as themselves and presses "Link MyAnimeList".
   `mal-oauth-start` writes a `mal_oauth_sessions` row holding `state`, a `code_verifier`, and
   **the attacker's `user_id`**, and returns MAL's authorize URL.
2. The attacker does **not** complete the flow. They send that authorize URL to a victim — it is an
   ordinary `myanimelist.net` link with a `state` parameter, and it looks exactly like a legitimate
   "connect your MAL account" link.
3. The victim, who is signed in to MyAnimeList, approves on MAL's own consent screen.
4. MAL redirects to `mal-oauth-callback`, which looks the row up **by `state` alone**, finds the
   attacker's `user_id` on it, and upserts the **victim's** MAL access and refresh tokens into
   `mal_accounts` under the attacker's account.

The attacker now holds a working MAL link to the victim's MyAnimeList account. What that reaches,
using only features the app already ships:

- **`mal-import`** reads the victim's whole MAL list — every title, status and score on it.
- **`mal-push`** *writes* to the victim's MAL list (`SPECS.md` §8), setting statuses on it.
- **`mal_refresh_token_if_needed`** keeps the stolen link alive for as long as the victim does not
  revoke the app in MAL's own settings, because MAL's refresh tokens rotate for a month at a time.

There is no step in which the victim is told whose account they linked to, and nothing in the app
afterwards distinguishes a stolen link from one the owner made.

**This is the classic OAuth account-linking CSRF.** `state` is present and is checked, but `state`
is doing only the job of naming the pending flow — it is not tied to the client that requested it,
so it authenticates the *flow* and not the *requester*. OAuth 2.0 Security Best Current Practice
treats this as the thing `state` must not be relied on for alone.

### The sign-in variant is the mirror image, and it is in scope

When `mal-oauth-start` is called with no session, `user_id` is null and the callback resolves or
creates a Supabase account from the MAL identity, then hands back a one-time `handoff` code. The
attacker cannot steal tokens this way — the redirect lands in the **victim's** browser, so the
handoff goes to the victim.

What it gives instead is **login CSRF**: the attacker completes a MAL sign-in for *their own* MAL
account up to the point of holding a handoff, then causes the victim's browser to land on
`/oauth-complete?handoff=<code>`. The victim's browser trades it at `mal-session-exchange` and is
now signed in **as the attacker**, on the attacker's library, without having typed anything. If the
victim then imports, pushes, or links their own MAL account, they do it into the attacker's
account. So the same binding is required on both variants, and for the same reason.

---

## Success criteria

1. A MAL authorize URL produced by one client **cannot** be completed usefully by any other client.
   Completing it elsewhere stores no tokens and creates no session.
2. Tokens from a completed consent reach `mal_accounts` **only** when the same signed-in user who
   started the flow presents the matching binding secret.
3. A handoff code is redeemable **only** by the client that started the sign-in.
4. The binding secret is never written to Postgres in recoverable form, never logged, and never put
   in a URL.
5. Every existing failure path still ends on one of the two sentences `mal-oauth-callback` is
   allowed to show (`prd/38` success criterion 3), and the two new ones it needs are added to that
   list deliberately rather than by accident.
6. The legitimate flows — link on native, link on web, sign-in on native, sign-in on web — still
   work, with no extra prompt and no second consent screen.
7. No MAL token is readable by any client role at any point, including while pending
   (`CLAUDE.md` guardrail #2).

---

## Scope

### In

- `mal-oauth-start`: mint a binding secret, return it, store only its hash.
- `mal-oauth-callback`: store the result as **pending** instead of writing `mal_accounts`.
- A new `mal-oauth-finalize` Edge Function: the authenticated step that checks the binding and
  commits the link.
- `mal-session-exchange`: require the binding secret alongside the handoff code.
- A migration: the `mal_pending_links` table, its grants, and its pruning.
- The client triggers, both platforms: `malLinkRepository.ts`, `malLinkRepository.web.ts`,
  and wherever the redirect is caught (`app/auth.tsx`, `app/oauth-complete.tsx`).
- `__tests__/clientGrants.test.ts` extended to cover the new table.

### Out, explicitly

- **Any change to what MAL scopes we request, or to the consent screen.** The user approves exactly
  what they do today.
- **Re-linking existing accounts.** Links already in `mal_accounts` stay; this changes how new ones
  are made. A stolen link made before this ships is not detectable after the fact and this plan
  does not pretend to find one — see Open questions q3.
- **PKCE itself.** `CodeChallengeMethod.Plain` stays, for the reason `SPECS.md` §1 already records
  (MAL rejects S256). The binding secret is a separate mechanism and does not fix, replace or
  depend on PKCE.
- **Any new category of MAL-obtained user data in Postgres.** The pending row holds the same two
  tokens `mal_accounts` already holds, for minutes instead of months — so guardrail #6's
  "goes back to the user" clause is not triggered. This is stated so a reviewer does not have to
  decide it.
- **Rate limiting the OAuth endpoints.** Worth doing, not this.
- **A second-factor or re-auth prompt before linking.** Considered and rejected: it would ask the
  honest user to do extra work on every link to stop an attack the binding secret already stops.

---

## Design

### The shape

```
client                     mal-oauth-start              MAL            mal-oauth-callback        mal-oauth-finalize
  |  platform ------------------>|                                                                     
  |                              | secret = random(32)                                                 
  |                              | store sha256(secret) on mal_oauth_sessions                          
  |<--- { url, bindingSecret } --|                                                                     
  | keep secret (sessionStorage web / memory native)                                                   
  |------------------------------|-- authorize url -->|                                                
  |                                                   |-- redirect(code,state) -->|                    
  |                                                                               | exchange with MAL  
  |                                                                               | INSERT mal_pending_links
  |<----------------- redirect ?finalize=<code> ----------------------------------|                    
  |  { finalizeCode, bindingSecret }  ------------------------------------------------->|              
  |                                                            claim row, sha256 match, auth.uid() match
  |                                                                              UPSERT mal_accounts  
  |<------------------------------ { linked: true } -----------------------------------|              
```

### Why a pending table rather than a flag on `mal_accounts`

The alternative was to write `mal_accounts` as the callback does today plus a `confirmed boolean`,
and have finalize flip it. **Rejected**, because `mal_accounts` is read by things that do not know
about this flow: the `mal_link_status` view, `mal_refresh_token_if_needed`, and every Edge Function
that calls `getValidMalAccessToken`. Each would need a `confirmed` filter, and the failure mode for
forgetting one is that an unconfirmed — i.e. possibly stolen — link works. A separate table fails
the other way: a reader that does not know about `mal_pending_links` cannot read a pending token at
all, because it is not in the table they read. **The fail-safe direction is the one where the new
state is invisible to old code.**

### `mal_pending_links`

```sql
create table public.mal_pending_links (
  code text primary key,                 -- the one-time finalize code, in the redirect
  user_id uuid references auth.users(id) on delete cascade,  -- null for the sign-in variant
  mal_user_id bigint not null,
  access_token text not null,
  refresh_token text not null,
  access_token_expires_at timestamptz not null,
  binding_hash text not null,            -- sha256 of the secret, hex; never the secret
  used boolean not null default false,
  expires_at timestamptz not null default now() + interval '10 minutes',
  created_at timestamptz not null default now()
);
alter table public.mal_pending_links enable row level security;
-- No policy and no grant to anon/authenticated: deny-all to every client role, the shape
-- mal_oauth_sessions and model_call_quota use. service_role reaches it and nothing else does.
grant select, insert, update, delete on public.mal_pending_links to service_role;
```

Four notes on that, each because getting it wrong is silent:

- **Deny-all is right here, where it is *not* right for `mal_accounts`.** Guardrail #2 is emphatic
  that what withholds `mal_accounts`' tokens is a **column** grant, because that table needs
  `mal_link_status` to work for its owner. This table needs nothing readable by a client at all, so
  the absence of a policy *is* the mechanism. **Do not add a table-level `grant select` here for
  debugging.**
- **10 minutes**, not the 2 of `mal_oauth_sessions`: the window is "MAL redirected, now the client
  has to come back", and a cold native app resuming from a browser hand-off can take a while.
- **Pruned** by extending `20261127000000_prune_oauth_transients.sql`'s existing `pg_cron` job, in
  the same migration, rather than adding a second job.
- **`used` is claimed atomically**, with the single-statement `update ... .eq('used', false)`
  pattern plan 80 step 1 just put into the other two functions. Writing it any other way here
  reintroduces the race knowingly.

### The binding secret

- 32 bytes from `crypto.getRandomValues`, hex-encoded, generated in `mal-oauth-start`.
- **Only its SHA-256 is stored**, so a Postgres read — by us, in a backup, or by anyone who ever
  gets a look at the table — does not yield a usable secret. This is the one credential in the
  flow that is held by the client and not by us, which is exactly what makes it evidence of being
  the same client.
- Returned in the `mal-oauth-start` **response body**, never in a URL, so it is not in browser
  history, not in a `Referer`, and not in any server's access log.
- Client storage: `sessionStorage` on web — scoped to the tab that opened the popup and cleared when
  it closes — and a module-level variable on native. Deliberately **not** `AsyncStorage` or
  `localStorage`: it should not outlive the attempt.

### Why this actually stops the attack

The attacker can make a `state` and send it anywhere, exactly as now. What they cannot do is
produce the secret, because it was returned to **them** and the check at finalize is
`sha256(presented) == stored` **and** `auth.uid() == pending.user_id`. Two readings:

- Attacker starts, victim consents: the pending row carries the **attacker's** `user_id`, so the
  attacker *does* hold the right secret — and this is why `auth.uid()` alone is not enough. But the
  attacker is also the only one who can finalize it, and finalizing it links **the victim's MAL
  tokens to the attacker's account**, which is the attack. **So the binding secret alone does not
  fix the link variant.** See q1: the pending row must additionally be refused when the MAL identity
  on it already belongs to a different Supabase account, and the honest answer is that the strong
  fix is to bind on `user_id` *at consent time*, which we cannot do because the victim's browser is
  the one at MAL. This is the open question that most needs the user's decision, and it is why this
  PRD is not a step plan yet.
- Attacker starts a sign-in, victim consents: the pending row has `user_id` null and the attacker
  holds the secret, but the finalize call is authenticated — and there is no session yet in the
  sign-in variant, so q2.

### `mal-session-exchange`

The handoff code gains the same binding: `mal-oauth-callback` copies the session's `binding_hash`
onto the handoff row, and `mal-session-exchange` takes `{ code, bindingSecret }` and compares. That
closes the login-CSRF half (criterion 3) with no new table, because `mal_session_handoffs` already
exists and is already claimed atomically as of plan 80 step 1.

---

## Edge cases

1. **The client loses the secret before finalizing** — a hard refresh on web, the OS killing the
   app on native. The pending row expires unused and nothing is linked. The user retries and gets a
   new flow. **Acceptable, and it is the fail-safe direction**, but it is a new way for a
   legitimate link to fail and the user-facing sentence has to say "please try linking again"
   rather than anything about a secret.
2. **The user starts two link flows** (two tabs, or a tab and a phone). Two pending rows, two
   secrets; each finalizes independently and the last write wins in `mal_accounts`. Harmless, since
   both are the same person's own MAL account.
3. **MAL redirects twice** (a double-open). The atomic claim on `mal_oauth_sessions` means the
   second gets the "no longer valid" sentence, as it already does since step 1.
4. **Finalize is called twice** with the same code. The atomic claim on `mal_pending_links` means
   the second does nothing; the client treats "already used" as success if `mal_accounts` shows a
   link, which it must check rather than assume.
5. **A pending row whose `user_id` has been deleted** — the account was deleted mid-flow. The
   `on delete cascade` removes the row.
6. **A guest links MAL.** `auth.uid()` exists for an anonymous user, so the flow is unchanged. Worth
   stating because guardrail #6 says a guest has zero MAL exposure *until* they link.
7. **The deploy window.** The client and three functions change together. A new client against an
   old callback gets a redirect with `linked=1` and no `finalize`; an old client against a new
   callback gets a `finalize` it ignores and no link. **Both are broken links, not security holes,**
   but the order matters and the check has to be run after the whole set is deployed — see q4.

---

## Open questions

**q1 — the link variant's residual hole, and the thing I most need an answer on.** As written above,
the binding secret stops a *third* party completing someone else's flow, but it does **not** stop
the original attack, because the attacker legitimately holds the secret for their own flow and the
victim's tokens are what land on it. Three candidate answers:

- **(a) Refuse at finalize when the MAL identity is already linked to a different account.** Cheap,
  and it closes the case where the victim had already used the app. Does nothing when the victim has
  never linked here, which is the likely case.
- **(b) Require the MAL identity to be confirmed by the finalizing user.** Show the MAL username or
  id that was returned and make the user confirm it is theirs before the link commits. This is the
  only answer that actually catches a first-time victim — but it **re-introduces a MAL identity
  field into the UI**, and `mal_username` was deliberately removed from everything on 2026-11-08
  under guardrail #6. We stopped requesting MAL's `name` field at all, so this would mean asking for
  it again.
- **(c) Accept the residual risk**, documented, on the grounds that this is a personal
  single-developer app with no attacker population, and ship (a) as a partial.

I would recommend **(a) plus (c)**, with (b) written down as the real fix if the app ever has users
who are not the developer — because (b) costs a compliance reversal that a personal app does not
need to pay. **This is a decision about accepting a known risk, so it is yours.**

**q2 — the sign-in variant has no session to authenticate the finalize against.** Either the
finalize step for sign-in is the existing `mal-session-exchange` (binding secret only, no
`auth.uid()`, which is sufficient for criterion 3), or the sign-in path keeps the handoff shape and
gets no pending table at all. I think the second is simpler and equally safe: **sign-in needs only
the secret on the handoff**, and the pending table exists only for the link variant. Confirm?

**q3 — do we invalidate existing links?** A link stolen before this ships is indistinguishable from
a real one. Forcing every account to re-link would be certain but costs every honest user a MAL
consent round trip. My recommendation: **no**, and say so in the PRD rather than leaving it unasked.

**q4 — who runs the deploy, and in what order?** This needs the migration pushed and **four**
functions deployed (`mal-oauth-start`, `mal-oauth-callback`, `mal-session-exchange`, the new
`mal-oauth-finalize`) plus a web deploy, and a session here cannot do any of it. Edge case 7 means
the window between them is a broken link. Is a brief broken-link window acceptable, or should the
callback accept both shapes for one release?

---

## Implementation plan

Written on the assumption that q1 resolves to **(a) + (c)** and q2 to **sign-in keeps the handoff
shape**. If either moves, this plan changes and the step list is re-cut before any code.

1. **Migration** — `mal_pending_links` with deny-all RLS and the `service_role` grant; add both it
   and the existing transients to the prune job; add `binding_hash` to `mal_oauth_sessions` and to
   `mal_session_handoffs`. One migration, since a half-applied set is a broken auth flow.
2. **`_shared/binding.ts`** — generate a secret, hash a secret, compare in constant time. One home
   for the primitive, with the hash-not-the-secret rule in its header.
3. **`mal-oauth-start`** — mint, store the hash, return the secret. Its response type changes, so
   `edgeFunctions.ts` changes with it.
4. **`mal-oauth-callback`** — write `mal_pending_links` for the link variant, redirect with
   `finalize=`; copy `binding_hash` onto the handoff row for the sign-in variant; the two new
   failure sentences.
5. **`mal-oauth-finalize`** — new, authenticated: atomic claim, hash compare, `auth.uid()` compare,
   q1(a)'s already-linked refusal, then the `mal_accounts` upsert that used to be in the callback.
6. **`mal-session-exchange`** — require and check the binding secret.
7. **Client** — secret storage per platform, the finalize call, the redirect handlers on both
   platforms.
8. **Tests** — `clientGrants.test.ts` extended to the new table; a `binding.ts` unit test; a
   source-shape test that the callback no longer writes `mal_accounts` and that finalize checks both
   conditions.
9. **Check `BZ`** — the four real flows on a device and on web, written for the user to run after
   the deploy.
