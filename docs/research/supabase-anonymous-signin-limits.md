# Supabase anonymous sign-ins — what rate-limits them, where it is set, and what it does **not** bound — primary-source reading

Read for the **carried candidate on `mal-import`'s `details` phase**, whose reasoning turns on one
unread fact. That phase (`supabase/functions/mal-import/index.ts`:132-141) needs only *a* Supabase
session — it takes up to `MAX_IDS_PER_REQUEST = 100` ids and fetches them at
`DETAIL_CONCURRENCY = 10` against MAL's public endpoints under this app's Client ID, with no MAL
account required (`:136-139`) — anonymous sign-ins are enabled on this project, and the anon key
ships in the public web bundle. The candidate names "Supabase's own per-IP cap on anonymous
sign-ups" as the deciding fact and calls it a dashboard read nobody has done.

**The documented half is now settled: the cap is real, documented four times over, on by default,
per IP, and 30 requests per hour.** But the reading's main finding is that **the cap is the wrong
lever**: it bounds how many *sessions* an IP can mint per hour, and nothing in Supabase's
documentation bounds how many times one session may invoke an Edge Function. So the dashboard
number the candidate waits on does not decide the §6 question it was being asked to decide.

- **Sources.** Five vendors/repos, eleven first-party locations:
  1. **[AUTH-RL]** — https://supabase.com/docs/guides/auth/rate-limits — the page that owns the
     number.
  2. **[ANON]** — https://supabase.com/docs/guides/auth/auth-anonymous — the first-party page that
     owns this topic, read in full.
  3. **[CAPTCHA]** — https://supabase.com/docs/guides/auth/auth-captcha
  4. **[PROD]** — https://supabase.com/docs/guides/deployment/going-into-prod — **[ANON]** links
     here for "every rate limit"; it carries a **second, older** copy of the same table.
  5. **[CLI-CFG]** — https://supabase.com/docs/guides/local-development/cli/config — the CLI
     configuration reference, i.e. the self-hosted/local form of the same setting.
  6. **[FN-LIMITS]** — https://supabase.com/docs/guides/functions/limits — re-read for question 6.
  7. **[FN-RL]** — https://supabase.com/docs/guides/functions/examples/rate-limiting — the only
     page `llms.txt` lists on rate-limiting Edge Functions.
  8. **[JS-REF]** — https://supabase.com/docs/reference/javascript/auth-signinanonymously
  9. **[MGMT]** — https://api.supabase.com/api/v1-json — the Management API's **own OpenAPI
     document**, read for the settable range of the limit. First-party machine-readable spec.
  - **[GOTRUE]** — the Auth server's **own Go source**, `github.com/supabase/auth` at tag
    **`v2.199.0`**. Files read: `internal/conf/configuration.go`,
    `internal/api/apilimiter/apilimiter.go`, `internal/api/api.go`, `internal/api/middleware.go`,
    `internal/api/anonymous.go`, `internal/sbff/sbff.go`. This is where the number physically lives
    and where the four documentation pages are either confirmed or caught.
  - **[AUTHJS]** — the **installed** client, `node_modules/@supabase/auth-js` at **2.112.2**
    (`src/GoTrueClient.ts`, `src/lib/types.ts`), pulled in by `node_modules/@supabase/supabase-js`
    **2.112.2**. Quoted with file and line.
- **Read:** 2026-12-03.
- **Each source's own stated date.** The good case and the bad case sit side by side here:
  - **[AUTH-RL]** — `Updated Oct 26, 2026` (the page's own `<time dateTime="2026-10-26T16:26:38Z">`).
  - **[ANON]** — `Updated Dec 1, 2026`. **Two days before this reading** — the freshest page in
    `docs/research/` so far, and worth noting precisely because it means the abuse paragraph quoted
    in finding 5 is current rather than inherited.
  - **[CAPTCHA]** — `Updated Nov 18, 2026`. **[PROD]** — `Updated Nov 18, 2026`.
    **[FN-LIMITS]** — `Updated Nov 20, 2026` (it was `Updated Oct 29, 2026` when
    `supabase-edge-function-limits.md` read it on 2026-11-18 — see finding 6).
  - **[CLI-CFG]** — **states no date.** The page ships the same `UpdatedAtSlotPortal` component as
    every other guide page but renders **no `Updated` line at all** (one occurrence of the string
    `Updated` in 1,093,196 bytes of HTML, and it is the component's name). Its staleness cannot be
    assessed from it.
  - **[JS-REF]** — **states no date**, the same silence `supabase-edge-function-limits.md` recorded
    for `functions-invoke` and `supabase-admin-users-and-mal-token-lifetime.md` for
    `auth-admin-createuser`. Every JS reference page behaves this way.
  - **[MGMT]** — `info.version: "1.0.0"` and **no date of any kind**; the response carries no
    `Last-Modified` (`Server: cloudflare`, `ETag`, `Date` only).
  - **No supabase.com page served a usable `Last-Modified`**, confirming
    `supabase-edge-function-limits.md`'s trap: the `/docs/…` responses carry none at all
    (`Server: Vercel`, `Etag`, `Date`). The `Updated` line in the body is the only meaningful date.
  - **[GOTRUE]** — git, not a page footer. `v2.199.0` published **2026-11-25T20:14:55Z**;
    `master`'s head at reading time was `de07a71a` (2026-12-02T11:12:47Z), and the two blocks the
    verdict rests on — `apilimiter.go`:192-195 and `middleware.go`:123-133 — were confirmed
    **byte-identical between `master` and the tag**, so the tag is quoted throughout. Each file's
    own last commit at the tag: `apilimiter.go` **2026-04-09**, `d03d7961` ("feat: support live
    reloading of individual rate limits (#2469)"); `middleware.go` **2026-11-03**, `384d83ad`;
    `api.go` **2026-11-17**, `10ef1078`; `anonymous.go` **2026-08-10**, `d6dec264`;
    `configuration.go` **2026-11-25**, `deb6d9ea`; `sbff.go` **2026-09-02**, `7bd9954a`.
  - **[AUTHJS]** — `package.json` `"version": "2.112.2"`, the version installed in this repo. No
    page date applies; this is source on disk.

**How it was read, and its limitations.**

1. Every page was pulled with `curl` and read locally, using the Markdown form
   (`.md` appended to the path returns `text/markdown`) for every quote, with the HTML form fetched
   separately only to read the `Updated` line — the same method, and the same injected
   `> Note for AI agents:` page furniture, that `supabase-edge-function-limits.md` records. That
   note is content, not direction; it was not followed and no feedback was sent anywhere.
2. **Nothing was executed and nothing live was touched.** No sign-in was attempted, no limit was
   induced, no 429 was observed, no Supabase CLI command was run, and **this project's dashboard
   and Management API were deliberately not read** — they are the user's. Every statement below is
   documented or source-read behaviour, **not observed behaviour**.
3. **The hosted platform's own configuration is unreadable, and that is the single biggest hole
   here.** Finding 3 shows the per-IP keying in **[GOTRUE]** is entirely dependent on a
   configuration value (`GOTRUE_RATE_LIMIT_HEADER`) that has **no default in the source**. Which
   header the hosted platform sets it to, and whether that header is attacker-controllable, is not
   in the repo and is not described by any page. The documentation's flat claim that limiting is
   per-IP by default therefore cannot be cross-checked against source — it can only be shown to be
   a *platform* fact rather than a *server* fact.
4. **`rate_limit_anonymous_users` on this project is UNVERIFIED.** The default is settled; the live
   value is not. The verdict is written so that it does not depend on the live value.

---

## 1. Finding — **30 requests per hour, per IP address**, and four first-party sources agree on it

**[AUTH-RL]**'s table row, verbatim and complete:

> | Anonymous sign-ins | `/auth/v1/signup` | IP Address | Yes | Defaults to 30 requests per hour,
> with a burst capacity equal to the configured limit. This limit only applies if the endpoint is
> called without an email or phone number in the request body. |

Four columns, each answering one of the questions asked: **the unit is the IP address**, it **is**
customizable, the number is **30**, and the window is **one hour**.

**[ANON]**, under "Abuse prevention and rate limits": "Anonymous sign-ins have an **IP-based rate
limit of 30 requests per hour**, which you can change in the
[dashboard](https://supabase.com/dashboard/project/_/auth/rate-limits)."

**[CLI-CFG]**, `auth.rate_limit.anonymous_users`, default **30**, required **false**: "**Number of
anonymous sign-ins that can be made per hour per IP address.** Requires
enable\_anonymous\_sign\_ins = true."

**[GOTRUE]**, `internal/conf/configuration.go`:495 — the field the three pages are describing:

```go
	RateLimitAnonymousUsers             float64 `split_words:"true" default:"30"`
```

and `internal/api/apilimiter/apilimiter.go`:192-195, which is where the *window* lives (the pages
only state it in prose):

```go
	o.AnonymousSignIns = tollbooth.NewLimiter(gc.RateLimitAnonymousUsers/(60*60),
		&limiter.ExpirableOptions{
			DefaultExpirationTTL: time.Hour,
		}).SetBurst(int(gc.RateLimitAnonymousUsers)).SetMethods([]string{"POST"})
```

`/(60*60)` **is** "per hour" — the limiter's rate argument is requests per second, so 30 becomes
0.00833 req/s, one token every **120 seconds**. `internal/api/api.go`:233 carries the matching
comment, `// rate limit per hour`.

**This is an unusually clean case and is worth recording as such**: four independent first-party
sources, two of them documentation and two of them source, give the same number with no divergence.
The default has also not moved — `default:"30"` is byte-identical at `v2.146.0`, `v2.150.0`,
`v2.199.0` and `master`.

Three mechanical details the pages do not give:

- **The bucket is a token bucket with burst 30 and refill 1 per 120 s**, so the first 30 requests
  from a cold IP are served **instantaneously**, not spread over the hour. **[AUTH-RL]** says this
  in prose — "a client that has been idle will tolerate a brief spike in traffic, but sustained
  requests above the rate limit are denied" — and `SetBurst(int(gc.RateLimitAnonymousUsers))` is the
  implementation. Note that the burst tracks the *configured* value here, which is why **[AUTH-RL]**
  calls anonymous sign-ins "an exception: the bucket capacity matches the configured number of
  anonymous sign-ins per hour" where every other bucket is pinned at 30.
- **`DefaultExpirationTTL: time.Hour`** evicts a per-IP bucket that goes unused for an hour, so an
  IP that pauses gets a full fresh burst. At the default that is the same throughput as refilling;
  it would matter if the limit were ever raised.
- **Only `POST` is limited** (`SetMethods([]string{"POST"})`). `/signup` is registered as `POST`
  only (`api.go`:236), so there is no gap.

### 1a. What counts as an anonymous sign-in — docs and source agree exactly

**[AUTH-RL]**: "This limit only applies if the endpoint is called **without an email or phone number
in the request body**." **[GOTRUE]**, `internal/api/api.go`:242-248:

```go
				if params.Email == "" && params.Phone == "" {
					if !api.config.External.AnonymousUsers.Enabled {
						return apierrors.NewUnprocessableEntityError(apierrors.ErrorCodeAnonymousProviderDisabled, "Anonymous sign-ins are disabled")
					}
					if _, err := api.limitHandler(limitAnonymousSignIns)(w, r); err != nil {
						return err
					}
					return api.SignupAnonymously(w, r)
				}
```

Note the ordering, which matters: **the "anonymous sign-ins are disabled" check runs *before* the
rate limiter**, so on a project with the provider off, the endpoint returns 422
`anonymous_provider_disabled` and consumes no token. And the two limits are genuinely disjoint —
**[AUTH-RL]**'s "Sign-ups and sign-ins" row (30 per 5 minutes) says "This limit **excludes**
anonymous sign-ins", matching the `else` branch at `api.go`:251-255 which applies `limitSignups`
only when an email or phone *is* present. **[CLI-CFG]** says the same of
`auth.rate_limit.sign_in_sign_ups`: "(excludes anonymous users)".

**Each call creates a new row.** `internal/api/anonymous.go`'s `SignupAnonymously` does
`a.signupNewUser(tx, newUser)` then `a.issueRefreshToken(...)` inside one transaction, with **no
lookup for an existing anonymous user** and no dedup of any kind. 30 calls make 30 users. It is also
gated by `config.DisableSignup` ("Signups not allowed for this instance") — a second, project-wide
off switch, distinct from the anonymous-provider toggle.

---

## 2. Finding — on by default at 30; the only thing you switch on is the provider, and three places change the number

**"Default-on" needs splitting in two, because the answer differs for the feature and for the
limit.**

- **The *feature* is default-off.** **[CLI-CFG]**, `auth.enable_anonymous_sign_ins`, default
  **false**: "Allow/disallow anonymous sign-ins to your project." **[GOTRUE]** agrees for the
  self-hosted server (`configuration.go`'s `External.AnonymousUsers.Enabled`). This project has
  turned it on — that is the premise the candidate starts from, and `CLAUDE.md` records it as a
  dashboard-only setting.
- **The *limit* is default-on, and there is nothing to enable.** It applies to the anonymous branch
  unconditionally (`api.go`:245, no feature flag around it). The only question is what number it
  carries.

**Where it is changed — three surfaces, all first-party:**

| Surface | Exact location | Name |
|---|---|---|
| Dashboard | **Authentication → Rate Limits**, `https://supabase.com/dashboard/project/_/auth/rate-limits` | "Anonymous sign-ins" |
| Management API | `PATCH https://api.supabase.com/v1/projects/$PROJECT_REF/config/auth` | `rate_limit_anonymous_users` |
| CLI / self-hosted | `supabase/config.toml` | `auth.rate_limit.anonymous_users` (env: `GOTRUE_RATE_LIMIT_ANONYMOUS_USERS`) |

**[AUTH-RL]** names the dashboard path in its own words — "you can configure them in your project
[**Authentication** > **Rate Limits**]" — and prints the Management API call verbatim, with
`"rate_limit_anonymous_users": 10` in its own example body. **[GOTRUE]**, `apilimiter.go`:26-29,
pins the env var: `envRateLimitAnonymousUsers = "GOTRUE_RATE_LIMIT_ANONYMOUS_USERS"`.

**The settable range comes from [MGMT], and only from there.** No prose page states it.
`UpdateAuthConfigBody.rate_limit_anonymous_users`:

```json
{"type": "integer", "minimum": 1, "maximum": 2147483647, "nullable": true}
```

So the limit can be set as low as **1 per hour per IP** and as high as int32 max — and **`0` is
below the minimum, so the limit cannot be set to "unlimited" through the API**. (The *read* schema,
`AuthConfigResponse_Output`, carries the JS-safe-integer bounds instead, i.e. no real constraint;
only the write schema constrains.) **[MGMT]** also names the API-readable form of the provider
toggle, `external_anonymous_users_enabled` (boolean), and of the forwarding switch in finding 3,
`security_sb_forwarded_for_enabled`.

One behavioural note from **[GOTRUE]**: `apilimiter.go`:293-297 rebuilds the limiter when the
configured value changes (the commit that introduced the file is literally "feat: support live
reloading of individual rate limits"), so a dashboard change takes effect **without a restart** —
and it rebuilds the bucket, which hands every IP a fresh full burst at the new size.

---

## 3. Finding — per-IP, **but the keying is a platform fact and not a server fact**, and the open-source default is "no limiting at all"

This is the crux the candidate asked about, and the documentation and the source do not say the same
thing. **Report both; the source wins on what the server does, and the documentation is the only
witness to what the hosted platform configures.**

**What the documentation says.** **[AUTH-RL]**: "Supabase Auth uses a **token bucket algorithm for
endpoint operations that are limited by IP address**", the table's `Limited By` column reads
**`IP Address`**, and the IP-forwarding section opens: "**By default, Supabase Auth uses the IP
address of the client for rate limiting.**" **[ANON]** and **[CLI-CFG]** both say "per IP address"
flatly. **[AUTH-RL]** gives no project-wide cap for this row — the only rows it marks
`Limited By: Project` are the email and SMS sending limits.

**What the server does.** **[GOTRUE]**, `internal/api/middleware.go`:123-133, verbatim and complete:

```go
func (a *API) performRateLimiting(lmt *limiter.Limiter, req *http.Request) error {
	if sbffAddr, ok := sbff.GetIPAddress(req); ok {
		if err := tollbooth.LimitByKeys(lmt, []string{sbffAddr}); err != nil {
			return apierrors.NewTooManyRequestsError(apierrors.ErrorCodeOverRequestRateLimit, "Request rate limit reached")
		}

		return nil
	}

	return a.performRateLimitingWithHeader(lmt, req)
}
```

**`req.RemoteAddr` is never consulted.** There are exactly two ways a key is derived:

1. **`Sb-Forwarded-For`**, if `GOTRUE_SECURITY_SB_FORWARDED_FOR_ENABLED` is on — and it is
   `default:"false"` (`configuration.go`:940), matching **[AUTH-RL]**'s "IP address forwarding must
   be explicitly enabled for new projects". `internal/sbff/sbff.go` takes the **leftmost**
   comma-separated value and requires it to parse as an IP (`net.ParseIP`), else the request
   proceeds unkeyed.
2. **Otherwise `performRateLimitingWithHeader`** (`middleware.go`:72-121), which reads whichever
   header `GOTRUE_RATE_LIMIT_HEADER` names, and whose **first branch is the finding**:

   ```go
   	limitHeader := a.config.RateLimitHeader

   	// If no rate limit header was set, ignore rate limiting
   	if limitHeader == "" {
   		return nil
   	}
   ```

   `RateLimitHeader string` at `configuration.go`:489 carries `split_words:"true"` and **no
   `default` tag** — unlike every `RateLimit*` numeric field beside it.

**So in the open-source server as shipped, with no `GOTRUE_RATE_LIMIT_HEADER` configured, anonymous
sign-ins are not rate-limited at all.** The limiter is constructed, wired and then skipped. There is
a second, quieter skip at `:106-113`: if the named header is present but its first value is
whitespace, the server logs `"first rate limit header value is empty, rate limiting is not applied"`
and returns `nil`.

**How to read the two together.** The hosted platform must set `GOTRUE_RATE_LIMIT_HEADER` to
whatever its proxy stamps the client IP into; that is the only mechanism by which **[AUTH-RL]**'s
"uses the IP address of the client" can be true, and the source therefore **corroborates the
documentation's claim while relocating it** — "per IP" is a property of Supabase's deployment, not
of the Auth server. Three consequences:

- **The claim is per-IP, not per-project, and nothing suggests a project-wide cap.** That is the
  answer the candidate needs, and it is not ambiguous in the documentation.
- **But the *strength* of "per IP" is unverifiable from here.** Which header the hosted platform
  trusts, and whether anything in front of it rewrites a client-supplied copy, is not in any
  readable source (limitation 3). A header-derived key is only as trustworthy as the proxy that
  sets it, and this reading cannot say which proxy that is. **Stated, not resolved.**
- **`Sb-Forwarded-For` is a caller-supplied key, and [GOTRUE] does not restrict who may send it.**
  `sbff.Middleware` gates only on `cfg.SbForwardedForEnabled`; it performs no check on the API key
  class. **[AUTH-RL]** says the restriction exists — "make a request with a [secret API key].
  Publishable API keys and legacy `anon`/`service_role` API keys are not supported" — so that
  enforcement lives somewhere outside the Auth server, the same unreadable gateway
  `supabase-edge-function-limits.md` hit. **This matters for a reason the candidate should know:
  with forwarding enabled and the key-class check absent, the rate-limit key would be chosen by the
  caller.** It is `default:"false"`, the documentation says the enforcement is there, and nothing
  here suggests it is not — but it is one more reason the live project's
  `security_sb_forwarded_for_enabled` is worth a glance while the rate-limit page is open.

**What exceeding it returns:** `apierrors.NewTooManyRequestsError(apierrors.ErrorCodeOverRequestRateLimit,
"Request rate limit reached")` — i.e. **429**, with error code `over_request_rate_limit`.
**[AUTH-RL]**: "When rate limits are exceeded, a **429 Too Many Requests** error is returned."

---

## 4. Finding — CAPTCHA **is** the documented mitigation, and it does cover this route

**[ANON]**'s own recommendation, verbatim and complete, is the answer to question 4:

> Because anonymous users are stored in your database, bad actors can abuse the endpoint to inflate
> your [database size](https://supabase.com/docs/guides/platform/database-size). [Enable invisible
> CAPTCHA or Cloudflare Turnstile](https://supabase.com/docs/guides/auth/auth-captcha) to prevent
> abuse of anonymous sign-ins.

**[PROD]**, under "Abuse prevention": "Supabase provides CAPTCHA protection on the signup, sign-in
and password reset endpoints."

**[AUTHJS]** says it in the method's own TSDoc, `src/GoTrueClient.ts`:739-740: "**It is recommended
to set up captcha for anonymous sign-ins to prevent abuse.** You can pass in the captcha token in
the `options` param." The parameter is real and typed —
`SignInAnonymouslyCredentials.options.captchaToken?: string` (`src/lib/types.ts`:653-664,
"Verification token received when the user completes the captcha on the site").

**And it genuinely covers the anonymous branch**, which no page states outright. **[GOTRUE]**,
`api.go`:232: `r.With(api.verifyCaptcha).Route("/signup", func(r *router) { … })` — the middleware
wraps the **whole** `/signup` route, so it runs before the email/phone test that forks to
`SignupAnonymously`. `verifyCaptcha` (`middleware.go`:247-287) short-circuits in exactly three
cases: CAPTCHA not enabled, admin credentials present, or `isIgnoreCaptchaRoute`, and that last one
is `if req.URL.Path != "/token" { return false }` (`:288-291`) — **it exempts only `/token`, never
`/signup`**. With CAPTCHA on, a POST to `/signup` with no token is a **400** `captcha_failed`:
`"captcha protection: request disallowed (no captcha_token found)"`.

**The dashboard path, verbatim from [CAPTCHA]:** "Navigate to the **Auth** section of your Project
Settings in the Supabase Dashboard and find the **Enable CAPTCHA protection** toggle under
**Settings > Authentication > Bot and Abuse Protection > Enable CAPTCHA protection**", at
`https://supabase.com/dashboard/project/_/auth/protection`. Enabling it needs a third-party account
(hCaptcha or Cloudflare Turnstile) and a **Secret key** pasted into Supabase, plus a frontend widget
to produce the token — so it is not a toggle-and-done change, and on this project it would have to
be wired into `src/account/guestMode.ts`'s one call. **[CAPTCHA]** only shows the React/web
components (`@hcaptcha/react-hcaptcha`, `@marsidev/react-turnstile`); **neither page says anything
about React Native**, which is this app's native half. That silence is where a design question would
start, and it is not answered here.

---

## 5. Finding — what **[ANON]** says in full, including the cleanup it does *not* do

**[ANON]** is the first-party page that owns this topic, and three things in it bear on the
candidate beyond the rate limit already quoted in finding 1.

**1. The harm it names is database size, not vendor load.** "Because anonymous users are stored in
your database, bad actors can abuse the endpoint to **inflate your database size**." That is
Supabase's own framing of the abuse risk: a storage-and-billing problem on *our* side. It says
nothing about a third-party API reached through such a session, which is the candidate's actual
worry, and no Supabase page does — the MAL-burden question is ours alone.

**2. Supabase does not clean up after itself.** Verbatim: "**Supabase doesn't delete anonymous users
automatically.** To delete them, run SQL like this:"

```sql
-- deletes anonymous users created more than 30 days ago
delete from auth.users
where is_anonymous is true and created_at < now() - interval '30 days';
```

So abuse leaves a permanent residue in `auth.users` that only a manual `delete` clears. **For this
project that remedy is not available as written** — the user cannot run SQL and there is no
dev/staging database — which makes prevention (finding 4) the only lever that does not require a
capability this project lacks. Worth knowing beside it: an anonymous user here is not inert, because
this app's RLS treats a guest as an ordinary owner; whatever rows a minted session writes are its
own, and deleting the user is what would reach them.

**3. The caution on RLS, which is a standing fact about this app's shape.** "Review your existing
RLS policies before enabling anonymous sign-ins. **Anonymous users use the `authenticated` role**,
so any policy written for signed-in users also applies to them." This repo already depends on
exactly that (`src/account/guestMode.ts`:1-6 — "an anonymous sign-in gives a guest a REAL, if
temporary, `auth.uid()`"), and it is the mechanism by which the candidate's stranger gets past
`verify_jwt`. **[ANON]**'s own table puts it plainly: an anonymous user's Postgres role is
`authenticated`, the same as a permanent user's, and only the `is_anonymous` claim distinguishes
them.

**One more thing [ANON] does *not* say**, since its absence is load-bearing: **it states no lifetime
for an anonymous user and no cap on how many may exist.** The only limits on the page are the
30/hour and the (manual) cleanup query.

---

## 6. Finding — **no documented limit on Edge Function invocations**, so the session cap does not bound the damage

Cross-checked against `docs/research/supabase-edge-function-limits.md` (read 2026-11-18) rather than
re-derived, per the standing rule. That file settles the per-invocation ceilings: **three** time
limits — a 400 s wall clock (150 s free), a 2 s CPU limit that excludes async I/O, and the binding
one, the **150-second request idle timeout** — none of them configurable, and
**"No limit on outbound `fetch` count (the 30-per-trace budget expressly excludes external APIs) and
none on its duration"**. Cite it for all of that.

**Two things have changed on [FN-LIMITS] since that reading, and one of them closes one of its
findings:**

1. **The page's date moved from `Updated Oct 29, 2026` to `Updated Nov 20, 2026`.**
2. **The CPU line now reads "per worker", where it read "per request".** Verbatim today: "Maximum
   CPU Time: 2s (Amount of actual time spent on the CPU **per worker** - does not include async
   I/O.)". That is precisely the divergence `supabase-edge-function-limits.md` finding 2c reported
   and declined to resolve — the per-worker supervisor tests `accumulated`, the worker's running
   total, not a per-request figure. **The documentation has moved to agree with the source.** The
   consequence that file drew ("a future session that starts counting CPU milliseconds should not
   trust the phrase 'per request'") stands; the phrase itself is gone.

   Everything else on the page is unchanged where it matters: 256 MB, the 150 s/400 s plan split,
   the 150 s request idle timeout, and the 30-requests-per-trace recursive-call budget. Only the
   deep links have been reshuffled (the wall-clock and CPU bullets now both point at a single
   `kb/troubleshooting/edge-function-limits`). **The 250 MB vs 256 MB contradiction with that
   file's `[KB-546]` was not re-checked.**

**Now the part that bears on this question, which that file had no reason to ask.**
**[FN-LIMITS]**'s "Platform limits" names only these rate-like figures: "Maximum log message length:
10,000 characters", "**Log event threshold: 100 events per 10 seconds**", and
"Recursive/Nested Function Calling: 30 requests per trace, within a 60-second window". **There is no
inbound invocation rate limit anywhere on the page**, and the recursive budget — per that file,
quoting its `[RECURSE]` — covers only Edge-Function-to-Edge-Function calls and expressly excludes
both inbound requests and calls to external APIs.

**Supabase's own answer to "how do I rate-limit an Edge Function" confirms the absence.** `llms.txt`
lists exactly one page on the subject, **[FN-RL]**, and it is a tutorial for building it yourself:
"**Rate Limiting Edge Functions with Upstash Redis.** … Upstash provides an HTTP/REST based Redis
client which is ideal for serverless use-cases … We can even rate limit based on the user ID from
Supabase Auth!" A vendor whose documented answer is "bring your own Redis" has no built-in limit to
document. **[PROD]**'s "Rate limiting, resource allocation, & abuse prevention" section likewise
covers Auth and Realtime limits and **names Edge Functions nowhere at all**.

**So the arithmetic goes the wrong way for the candidate's framing.** One anonymous sign-in yields a
session whose access token is valid for **3600 s** by default (**[GOTRUE]**,
`configuration.go`:1172-1173 — `if config.JWT.Exp == 0 { config.JWT.Exp = 3600 }`) and is
refreshable at `/auth/v1/token`, itself limited to 150 requests per 5 minutes per IP
(**[AUTH-RL]**). Within that hour, **nothing documented limits how many times that one session may
invoke `mal-import`**. The 30/hour cap bounds *account creation*; it does not bound *MAL requests*,
and the ratio between them is unbounded. Reaching the cap at all would require minting 31 sessions
in an hour, which an abuser has no reason to do.

---

## 7. Finding — `signInAnonymously` **always mints a new user**; it never reuses a session

**[AUTHJS]**, `src/GoTrueClient.ts`:804-815, the part that matters:

```ts
  async signInAnonymously(credentials?: SignInAnonymouslyCredentials): Promise<AuthResponse> {
    try {
      const res = await _request(this.fetch, 'POST', `${this.url}/signup`, {
        headers: this.headers,
        body: {
          data: credentials?.options?.data ?? {},
          gotrue_meta_security: { captcha_token: credentials?.options?.captchaToken },
        },
        xform: _sessionResponse,
      })
```

**There is no read of the stored session, no `getSession`, no early return, and no lock.** It is an
unconditional `POST /auth/v1/signup` with an empty body (`data: {}` and a `captcha_token` that is
`undefined` unless passed), which is exactly the shape finding 1a identifies as an anonymous
sign-in. Everything after the request is bookkeeping: on success it calls `this._saveSession(…)` and
`_notifyAllSubscribers('SIGNED_IN', session)`, overwriting whatever session was in storage.

The absence of a lock is worth pinning, because several neighbours have one: `getUser` (`:3197`),
`updateUser` (`:3378`) and `setSession` (`:3572`) each wrap their work in
`this._acquireLock(this.lockAcquireTimeout, …)`. `signInAnonymously` does not appear in that list at
all. **So two concurrent calls make two users**, and nothing in the client deduplicates them.

**This contradicts a comment in this repo, and the comment is the thing that is wrong.**
`src/account/guestMode.ts`:22 reads *"Starts (or resumes, if one is already active) an anonymous
session."* **It never resumes.** What makes a guest's library survive a relaunch is `AsyncStorage`
plus the client's own session restore (`src/account/supabaseClient.ts`), not this function — and in
practice the call site is only reached when there is no session, so the behaviour is right and only
the description is false. Left unfixed here deliberately (this reading changes no code), but it is
the exact failure mode `CLAUDE.md`'s "a false claim about a mechanism is invisible to any test"
names, and it should be corrected in a commit that owns that file. Two real consequences of the true
behaviour: a guest who signs out and taps "Continue as a guest" again gets a **new, empty** account
rather than their old one (consistent with **[ANON]**'s "loses access to their account when they
sign out"), and **every tap spends one of the 30 tokens**, so a user re-tapping on a flaky network
is drawing from the same bucket an abuser would.

---

## 8. Vendor self-contradictions and silences, reported rather than resolved

The house rule from `android-adaptive-icon.md`, `supabase-admin-users-and-mal-token-lifetime.md` and
`pg-net-http-post.md` applies: where two official pages disagree, both are recorded.

1. **The burst: "equal to the configured limit" vs "up to 30".** **[AUTH-RL]** says "Defaults to 30
   requests per hour, **with a burst capacity equal to the configured limit**", and explicitly calls
   anonymous sign-ins the one exception to the 30-request bucket every other endpoint gets.
   **[PROD]** says "30 requests per hour (**with bursts up to 30 requests**)" — the generic phrasing
   it uses for every other row. **[GOTRUE]** sides with **[AUTH-RL]**:
   `SetBurst(int(gc.RateLimitAnonymousUsers))`, the configured value, against the literal `30` in
   `SetBurst(30)` on the `Token` and `Verify` limiters two lines below. **So [PROD] is the page that
   is wrong, and it is only wrong once you change the limit** — at the default the two readings
   coincide. The practical bite: **lowering the limit also lowers the burst**, so setting it to 2
   does not leave an attacker 30 free sign-ins.
2. **[PROD] is a stale duplicate of [AUTH-RL], and [ANON] sends you to it.** **[ANON]** says "For
   every rate limit, see [Rate limiting, resource allocation, and abuse prevention]" — i.e. at
   **[PROD]**, whose table omits the `Customizable` column entirely, omits the "Sign-ups and
   sign-ins" and Web3 rows that **[AUTH-RL]** has, expresses the same limits in different units
   (360/hour vs 30 per 5 minutes for verification; 1800/hour vs 150 per 5 minutes for token
   refresh — arithmetically equal, so not contradictions), and still carries a dated
   "As of 3 Sep 2024" note. Both pages claim `Updated Nov 18, 2026`. **Quote [AUTH-RL]; treat
   [PROD] as a copy.**
3. **[PROD]'s footnotes do not exist.** Its anonymous row is `` `/auth/v1/signup`[^2] `` and its
   email row `` `/auth/v1/user`[^1] `` — and **neither `[^1]:` nor `[^2]:` is defined anywhere on
   the page**, in either the Markdown or the HTML form, where the markers render as literal text.
   The footnote that would explain how the anonymous `/auth/v1/signup` row differs from the other
   `/auth/v1/signup` rows — the single most confusing thing about the table, three rows sharing one
   path — is simply missing. **[AUTH-RL]** answers it in prose instead (finding 1a), which is
   another reason to prefer that page.
4. **Silence: no page states the token bucket's refill granularity.** "30 per hour" is prose on all
   three pages; that it is one token every 120 s with a burst of 30, and that an idle bucket is
   evicted after an hour, comes only from `apilimiter.go`:192-195. A reader of the documentation
   alone would reasonably expect either a fixed hourly window or a smooth 30/hour drip, and would be
   wrong about the first 30 requests either way.
5. **Silence: [CLI-CFG] carries no date** (above), and it is the page a self-hosted or local reading
   would rely on. **[JS-REF]** carries none either, and its served body for an automated reader is a
   navigation shell plus two code samples — the "recommended to set up captcha" sentence that the
   installed TSDoc carries is **not** on the rendered page.
6. **Silence: no first-party page states what the hosted platform sets `GOTRUE_RATE_LIMIT_HEADER`
   to**, which finding 3 shows is the thing the whole per-IP claim rests on.

---

## 9. What this reading does **not** establish

Stated so none of it is mistaken for answered:

- **This project's live `rate_limit_anonymous_users`.** The default is 30; the configured value was
  deliberately not read (limitation 2). It is one dashboard field, and the verdict is written not to
  depend on it.
- **Whether CAPTCHA protection is currently on for this project**, and whether
  `security_sb_forwarded_for_enabled` is on. Both are on the same two dashboard pages as the limit.
- **Which header the hosted platform keys the limit by**, and therefore how hard the per-IP cap is
  to evade by any means other than renting addresses (finding 3, limitation 3). Nothing readable
  says, and nothing here should be read as claiming it is or is not spoofable.
- **Whether the hosted gateway enforces [AUTH-RL]'s "secret API key only" rule for
  `Sb-Forwarded-For`.** The Auth server does not; the gateway is not open source.
- **Any observed 429, any measured burst, any timing.** Nothing was executed (limitation 2). Every
  number here is documented or source-read.
- **Whether a per-project or per-account cap exists anywhere.** No page states one and none was
  found; this is an argument from absence across **[AUTH-RL]**, **[ANON]**, **[CLI-CFG]**,
  **[PROD]** and **[FN-LIMITS]**, not a positive finding.
- **How CAPTCHA would be wired on React Native**, which finding 4 leaves open and which is a design
  question rather than a vendor fact.
- **Anything about MAL's tolerance.** §6 of the MAL agreement carries no number
  (`docs/research/mal-api-agreement.md`, and `CLAUDE.md` guardrail #3), so no Supabase figure can be
  compared against a threshold. What counts as an unreasonable burden is not a vendor fact available
  from either vendor.
- **What the candidate should do.** That is the PRD's decision and, per the candidate's own note and
  `CLAUDE.md`'s guardrail #6, a question that goes back to the user. This file supplies the inputs.

---

## Verdict — the cap is real, and the candidate's premise survives it

**The documented limit exists, and it is exactly what the candidate guessed in shape: 30 anonymous
sign-ins per hour, per IP address, on by default, customizable down to 1 and not to 0** — asserted
by **[AUTH-RL]**, **[ANON]** and **[CLI-CFG]**, implemented as `default:"30"` divided by `60*60` in
**[GOTRUE]** `v2.199.0`, unchanged since at least `v2.146.0`, with a burst equal to the configured
value and a 429 `over_request_rate_limit` on breach. Nothing is ambiguous about the number, the
window or the unit. **The one real caveat is that "per IP" is a property of Supabase's deployment
rather than of the Auth server**, whose own default keys nothing and limits nothing (finding 3) — so
how hard the cap is cannot be settled from here.

**But the cap does not do the work the candidate needs it to do, and that is the finding to carry
forward.** It bounds *sessions per hour per IP*, and the thing that would burden MAL is
*invocations*, of which one session can make an unbounded number: no first-party page documents any
inbound rate limit on an Edge Function, and Supabase's own documented answer to that need is a
third-party Redis tutorial (finding 6). **A single anonymous session, minted once, well inside a
limit of 30, is sufficient to drive `mal-import`'s `details` phase as often as the attacker likes.**
So the §6 exposure is real and the per-IP cap is not what contains it. Two things actually do, and
both are ours rather than Supabase's — **so they are repo facts, offered as the frame the PRD should
argue in, not as vendor findings**: the **`api_cache` read-through at 30-day TTL**
(`supabase/functions/mal-import/index.ts`:104-120 reads the shared cache first and fetches only the
misses), which means a given anime id costs MAL **at most one request per 30 days no matter how many
sessions ask for it** — so the ceiling on MAL traffic is the size of MAL's catalogue per TTL window,
not the number of sessions — and the **150-second request idle timeout** that
`docs/research/supabase-edge-function-limits.md` identified, which bounds one invocation but not
their number.

**The one precise lookup left for the user, and it is now a confirmation rather than a question:**
open **Authentication → Rate Limits** at
`https://supabase.com/dashboard/project/_/auth/rate-limits` and read the **"Anonymous sign-ins"**
field. **30 is the expected value**; anything else means someone changed it. While on that page, the
**IP Address Forwarding** section is in the same panel, and the CAPTCHA toggle of finding 4 is one
page over at `/auth/protection` ("Bot and Abuse Protection"). All three are reads, not SQL, and none
needs a staging database. If a terminal is preferable to the dashboard,
`GET https://api.supabase.com/v1/projects/$PROJECT_REF/config/auth` returns
`rate_limit_anonymous_users`, `external_anonymous_users_enabled` and
`security_sb_forwarded_for_enabled` in one response (**[AUTH-RL]** prints the call; it needs a
personal access token from `https://supabase.com/dashboard/account/tokens`).
