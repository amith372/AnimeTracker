# `auth.admin.createUser` on a registered email, admin lookup by email, and MAL's refresh-token lifetime — primary-source reading

Read for **`prd/38` q1 (plan 52)**: `mal-oauth-callback` looks up a MAL identity in `mal_accounts`
and, finding no row, calls `supabase.auth.admin.createUser` with a synthetic email derived from the
MAL user id (`supabase/functions/mal-oauth-callback/index.ts:139`). If that row is gone but the
Supabase account still exists, the email is already registered. Whether that is a hard lockout or a
harmless no-op turns on what `createUser` does in that case, on whether a lookup fallback exists,
and on how often the sign-in path runs at all.

- **Sources.** Two vendors, eight first-party documentation/spec/source locations:
  1. **[GOTRUE]** — the Supabase Auth server's **own Go source**, `github.com/supabase/auth` at tag
     **`v2.198.0`**. Files read: `internal/api/admin.go`, `internal/api/api.go`,
     `internal/api/pagination.go`, `internal/api/mail.go`, `internal/api/errors.go`,
     `internal/api/apierrors/apierrors.go`, `internal/api/apierrors/errorcode.go`,
     `internal/models/user.go`. This is the component that actually decides question 1, and no
     documentation page states its answer (finding 1e).
  2. **[GOTRUE-SPEC]** — `openapi.yaml` at the same tag: Supabase Auth's own OpenAPI description of
     its REST surface.
  3. **[AUTHJS]** — the **installed** client, `node_modules/@supabase/auth-js` at **2.112.2**
     (`src/GoTrueAdminApi.ts`, `src/lib/fetch.ts`, `src/lib/errors.ts`, `src/lib/error-codes.ts`,
     `src/lib/constants.ts`, `src/lib/types.ts`), pulled in by
     `node_modules/@supabase/supabase-js` **2.112.2**. Quoted with file and line.
  4. **[SB-REF-CREATE]** — https://supabase.com/docs/reference/javascript/auth-admin-createuser
  5. **[SB-REF-LIST]** — https://supabase.com/docs/reference/javascript/auth-admin-listusers
  6. **[SB-ERRORS]** — https://supabase.com/docs/guides/auth/debugging/error-codes
  7. **[MAL-AUTH]** — https://myanimelist.net/apiconfig/references/authorization — **MAL's own
     developer reference for its OAuth flow.** Reading it is squarely inside guardrail #3's carve-out
     (MAL's text *about* the API, read to learn what we may do); nothing from it is parsed into the
     app, and it contains no anime data to parse.
  8. **[GOTRUE-OLD]** — the same `admin.go` at tags **`v2.0.0`** (`api/admin.go`; the path moved
     later) and **`v2.50.0`**, read only to answer "has this behaviour always been so".
- **Read:** 2026-11-18.
- **Each source's own stated date:**
  - **[GOTRUE]/[GOTRUE-SPEC]** — git, not a page footer. `v2.198.0` was published
    **2026-11-16T15:16:10Z**. `master`'s head at reading time was **`10ef1078`**
    (2026-11-17T16:19:39Z), and **`internal/api/admin.go`, `internal/api/pagination.go` and
    `internal/models/user.go` are byte-identical between `master` and `v2.198.0`** (verified by
    `diff` on 2026-11-18), so the tag is quoted throughout. `admin.go`'s own last commit is
    **`a1511d25`, 2026-08-31T10:02:37Z** — the handler in finding 1 has not changed in two and a
    half months.
  - **[AUTHJS]** — `package.json` `"version": "2.112.2"`, the version installed in this repo. No
    page date applies; this is source on disk.
  - **[SB-REF-CREATE]/[SB-REF-LIST]/[SB-ERRORS]** — **none of the three states a date.** No "last
    updated" line in the body (counted: 0 occurrences of `last updated` in the error-codes page's
    extracted text) and **no `Last-Modified` header** on any of the three responses.
  - **[MAL-AUTH]** — **states no date at all, by any spelling.** Case-insensitive counts over the
    whole downloaded HTML: `last updated` 0, `updated` 0, `revision` 0, `changelog` 0, `version` 0,
    `2024` 0, `2025` 0, `2026` 0. No `Last-Modified` header either. **This is the same silence
    `mal-api-v2-fields.md` records for MAL's API reference**, and it means this page's staleness
    cannot be assessed from the page. One more sign of its maintenance state: its table of contents
    links to `#under-development`, and **no element with that id exists in the page** (checked by
    enumerating every `id="…"` in the HTML) — a dangling anchor to a section that is not there.

**How it was read, and its limitations.**

1. Every page and source file was pulled with `curl` and read locally; **every quoted string below
   is those bytes or the bytes on disk in `node_modules`.** Sizes: **[MAL-AUTH]** 25,342 B,
   **[SB-REF-CREATE]** 24,591 B, **[SB-REF-LIST]** 24,378 B, **[SB-ERRORS]** 290,434 B,
   **[GOTRUE-SPEC]** 152,877 B, `internal/api/admin.go` 22,928 B, `internal/models/user.go`
   38,985 B.
2. **No Supabase API was called, no live project was touched, and no user was created or deleted.**
   Every statement about runtime behaviour below is read off the server's source, not observed. That
   is the honest limit of this reading: it says what `v2.198.0` does, not what the hosted project
   ran on 2026-11-18.
3. **Two version gaps this reading cannot close**, both stated rather than papered over:
   - **The hosted Auth server's version is not readable from this repo.** Supabase chooses it; no
     migration, secret or source file here names it. Finding 1e is the mitigation: the behaviour has
     been identical since **v2.0.0 (2021-07-19)**, so the version gap does not change the answer.
   - **The deployed Edge Function client is not pinned.** `supabase/functions/_shared/supabaseAdmin.ts:4`
     imports `https://esm.sh/@supabase/supabase-js@2` — a bare major. So the function that calls
     `createUser` runs whatever `2.x` esm.sh resolved at deploy time, **not necessarily the 2.112.2
     in `node_modules`**. The installed copy is what finding 1c quotes; finding 1e covers why the
     difference does not matter for the status code.
4. **[SB-ERRORS]** is a multi-language page (JS, Swift, Kotlin, C#); only the JavaScript paragraphs
   are quoted, and they are identified as such.

---

## 1. Finding — an already-registered email is a **hard 422 `email_exists`**, and the existing user is **not** returned

### 1a. The server rejects before it creates anything

**[GOTRUE]** `internal/api/admin.go`, inside `adminUserCreate`, lines 421–432 verbatim:

```go
	if params.Email != "" {
		params.Email, err = a.validateEmail(params.Email)
		if err != nil {
			return err
		}
		if user, err := models.IsDuplicatedEmail(db, params.Email, aud, nil, config.Experimental.ProviderLinkingDomains); err != nil {
			return apierrors.NewInternalServerError("Database error checking email").WithInternalError(err)
		} else if user != nil {
			return apierrors.NewUnprocessableEntityError(apierrors.ErrorCodeEmailExists, DuplicateEmailMsg)
		}
		providers = append(providers, EmailProvider)
	}
```

Read it closely: `IsDuplicatedEmail` **returns the duplicate `*models.User`**, the handler binds it
to `user`, and then **throws it away** — the error carries a code and a message, nothing else. **The
existing user is found and discarded.** That is the single most consequential line in this reading:
the information the Edge Function needs is loaded into memory on the server and deliberately not
sent.

That this is the route `supabase-js` calls is **[GOTRUE]** `internal/api/api.go:383–385`:

```go
			r.Route("/users", func(r *router) {
				r.Get("/", api.adminUsers)
				r.Post("/", api.adminUserCreate)
```

The three constants, each from the file that owns it:

- **422** — `internal/api/apierrors/apierrors.go:77–79`:
  ```go
  func NewUnprocessableEntityError(errorCode ErrorCode, fmtString string, args ...any) *HTTPError {
  	return NewHTTPError(http.StatusUnprocessableEntity, errorCode, fmtString, args...)
  }
  ```
- **the code string** — `internal/api/apierrors/errorcode.go:14`:
  ```go
  	ErrorCodeEmailExists                       ErrorCode = "email_exists"
  ```
- **the message** — `internal/api/errors.go:20`:
  ```go
  	DuplicateEmailMsg = "A user with this email address has already been registered"
  ```

**[SB-ERRORS]** agrees on both halves independently. Its error-code table, verbatim:

> email_exists
> Email address already exists in the system.

and its "HTTP status codes" section, verbatim:

> 422 Unprocessable Entity
> Sent out when the API request is accepted, but cannot be processed because the user or Auth server
> is in a state where it cannot satisfy the request.

### 1b. The wire shape depends on a header the client always sends

**[GOTRUE]** `internal/api/errors.go`, `handleResponseErrorHTTP`, lines 161–169 verbatim:

```go
	if e.ErrorCode != "" {
		w.Header().Set("x-sb-error-code", e.ErrorCode)
	}

	if apiVersion.Compare(APIVersion20240101) >= 0 {
		resp := HTTPErrorResponse20240101{
			Code:    e.ErrorCode,
			Message: e.Message,
		}
```

with `HTTPErrorResponse20240101` declared at `internal/api/errors.go:76–79`:

```go
type HTTPErrorResponse20240101 struct {
	Code    apierrors.ErrorCode `json:"code"`
	Message string              `json:"message"`
}
```

and the pre-2024 shape being `HTTPError` itself, `internal/api/apierrors/apierrors.go:48–55`:

```go
type HTTPError struct {
	HTTPStatus      int    `json:"code"`                 // do not rename the JSON tags!
	ErrorCode       string `json:"error_code,omitempty"` // do not rename the JSON tags!
	Message         string `json:"msg"`                  // do not rename the JSON tags!
```

**[AUTHJS]** always opts into the newer shape — `src/lib/fetch.ts:186–188`:

```ts
  if (!headers[API_VERSION_HEADER_NAME]) {
    headers[API_VERSION_HEADER_NAME] = API_VERSIONS['2024-01-01'].name
  }
```

(`API_VERSION_HEADER_NAME` is `'X-Supabase-Api-Version'`, `src/lib/constants.ts:33`.) So the body
this app receives is:

```
HTTP/1.1 422 Unprocessable Entity
x-sb-error-code: email_exists

{"code":"email_exists","message":"A user with this email address has already been registered"}
```

### 1c. What the installed client hands back — `error`, and `user: null`

**[AUTHJS]** `src/GoTrueAdminApi.ts:482–494` verbatim, the whole method:

```ts
  async createUser(attributes: AdminUserAttributes): Promise<UserResponse> {
    try {
      return await _request(this.fetch, 'POST', `${this.url}/admin/users`, {
        body: attributes,
        headers: this.headers,
        xform: _userResponse,
      })
    } catch (error) {
      if (isAuthError(error)) {
        return { data: { user: null }, error }
      }

      throw error
    }
  }
```

It is a thin POST passthrough with **no handling of its own for an existing user** — so whatever the
server decides is what the caller sees, and on a 422 the destructured `data.user` is **`null`**.

The error object is built at `src/lib/fetch.ts:145`:

```ts
  throw new AuthApiError(_getErrorMessage(data), error.status || 500, errorCode)
```

where `errorCode` was taken from `data.code` (`src/lib/fetch.ts:103–110`, gated on the response's API
version being ≥ 2024-01-01 — which 1b shows it always is). `AuthApiError` carries both fields,
`src/lib/errors.ts:64–72`:

```ts
export class AuthApiError extends AuthError {
  status: number

  constructor(message: string, status: number, code: string | undefined) {
    super(message, status, code)
    this.name = 'AuthApiError'
    this.status = status
    this.code = code
  }
```

`'email_exists'` is in the installed `ErrorCode` union at `src/lib/error-codes.ts:10`, so a
comparison against it typechecks. **[SB-ERRORS]** states the same contract for JavaScript, verbatim:

> Errors originating from the server API classed as AuthApiError always have a code property that
> can be used to identify the error returned by the server. The status property is also present,
> encoding the HTTP status code received in the response.

**So, for question 1:** `error.status === 422`, `error.code === 'email_exists'`, `data.user === null`.
**Nothing returns the existing user**, and **this matches the installed 2.112.2** — the mapping is
performed by that very copy's `handleError`.

### 1d. What the duplicate check actually tests — and it does catch the `prd/38` case

**[GOTRUE]** `internal/models/user.go:989–1034`, `IsDuplicatedEmail`: it reads the **`identities`**
table by lowercased email, keeps the user ids whose provider is in the `"default"` account-linking
domain, skips the `currentUser` (passed as `nil` from `adminUserCreate`, so nothing is skipped), and
requires the found user's `Aud` to match the request's audience — and then, lines 1026–1033
verbatim:

```go
	// out of an abundance of caution, if nothing was found via the
	// identities table we also do a final check on the users table
	user, err := FindUserByEmailAndAudience(tx, email, aud)
	if err != nil && !IsNotFoundError(err) {
		return nil, errors.Wrap(err, "unable to find user email address for duplicates")
	}

	return user, nil
}
```

The belt-and-braces fallback to the users table matters here: **the scenario `prd/38` q1 describes —
the `mal_accounts` row deleted, the Supabase account still present — is caught either way.** A
missing `mal_accounts` row has no bearing on this check; deleting an app-level row does not make an
`auth.users` email available again.

### 1e. Version stability — and the two silences

**[GOTRUE-OLD]**, `api/admin.go` at **`v2.0.0`** (published 2021-07-19), lines 195–202:

```go
		if err := a.validateEmail(ctx, params.Email); err != nil {
			return err
		}
		if exists, err := models.IsDuplicatedEmail(a.db, instanceID, params.Email, aud); err != nil {
			return internalServerError("Database error checking email").WithInternalError(err)
		} else if exists {
			return unprocessableEntityError("Email address already registered by another user")
		}
```

and at **`v2.50.0`**:

```go
		if user, err := models.IsDuplicatedEmail(db, params.Email, aud); err != nil {
			return internalServerError("Database error checking email").WithInternalError(err)
		} else if user != nil {
			return unprocessableEntityError(DuplicateEmailMsg)
		}
```

**The 422 has been constant across the entire v2 line, 2021 to now.** What changed is the
*message* (`"Email address already registered by another user"` → `"A user with this email address
has already been registered"`) and the later addition of the machine-readable `email_exists` code.
**The practical rule: branch on `status === 422 && code === 'email_exists'`, never on the message
text** — the message is the part with a history of changing.

**Two silences, reported because they decide how this fact must be cited.**

- **[SB-REF-CREATE]** says nothing whatsoever about an already-registered email. Its entire prose is
  three sentences — "Creates a new user. This function should only be called on a server. Never
  expose your `service_role` key in the browser." — followed by three examples
  (`user_metadata`, `email_confirm`, `phone_confirm`). No error table, no mention of `email_exists`.
- **[GOTRUE-SPEC]** is worse: **`POST /admin/users` is not in the OpenAPI document at all.**
  `/admin/users` (line 1853) declares only a `get`. Enumerating every path in the file shows no
  create-user operation anywhere, and `email_exists` appears **0 times** in the whole 152 KB spec.

So this finding rests on **source, not documentation** — which is why §1a quotes the Go file and the
line numbers rather than a doc page, and why a re-read should re-check the source rather than the
reference.

---

## 2. Finding — there is **no supported admin lookup by email, and none by `user_metadata`**; `listUsers` does not filter server-side through the SDK

### 2a. The documented admin surface, and the installed one, agree

**[SB-REF-LIST]**'s navigation lists the whole Auth Admin section, verbatim and in full:

> Overview
> createProvider
> createUser
> deleteFactor
> deleteProvider
> deleteUser
> generateLink
> getProvider
> getUserById
> inviteUserByEmail
> listFactors
> listProviders
> listUsers
> signOut
> updateProvider
> updateUserById

**[AUTHJS]** agrees — the user-admin methods declared in `src/GoTrueAdminApi.ts` are `signOut`
(142), `inviteUserByEmail` (232), `generateLink` (372), `createUser` (482), `listUsers` (523),
`getUserById` (625), `updateUserById` (786), `deleteUser` (836), plus MFA and OAuth-client methods.

**There is no `getUserByEmail`, and nothing keyed on `user_metadata`, in either list.** Lookup by id
or a list; that is the surface.

### 2b. `listUsers` sends **only** `page` and `per_page` — no filter

**[AUTHJS]** `src/GoTrueAdminApi.ts:528–537`, the request it builds:

```ts
      const response = await _request(this.fetch, 'GET', `${this.url}/admin/users`, {
        headers: this.headers,
        noResolveJson: true,
        query: {
          page: params?.page?.toString() ?? '',
          per_page: params?.perPage?.toString() ?? '',
        },
        xform: _noResolveJsonResponse,
      })
```

and the only parameters its type admits, `src/lib/types.ts:1869–1874`:

```ts
export type PageParams = {
  /** The page number */
  page?: number
  /** Number of items returned per page */
  perPage?: number
}
```

**[SB-REF-LIST]** says the same in one line, verbatim: "An object which supports `page` and `perPage`
as numbers, to alter the paginated results." **So through the SDK: no server-side filtering. The
caller pages through every user in the audience and matches client-side.**

### 2c. The server *does* implement a `filter` — undocumented, unreachable from the SDK, and the wrong shape anyway

This is the part worth knowing before anyone proposes it. **[GOTRUE]** `internal/api/admin.go:128`:

```go
	filter := r.URL.Query().Get("filter")
```

passed through to **[GOTRUE]** `internal/models/user.go:893–901`:

```go
func FindUsersInAudience(tx *storage.Connection, aud string, pageParams *Pagination, sortParams *SortParams, filter string) ([]*User, error) {
	users := []*User{}
	q := tx.Q().Where("instance_id = ? and aud = ?", uuid.Nil, aud)

	if filter != "" {
		lf := "%" + filter + "%"
		// we must specify the collation in order to get case insensitive search for the JSON column
		q = q.Where("(email LIKE ? OR raw_user_meta_data->>'full_name' ILIKE ?)", lf, lf)
	}
```

Four reasons this is not an answer to question 2, each from the quoted line:

1. **It is not in [GOTRUE-SPEC].** Searching the OpenAPI document for `name: filter` (and `sort`,
   `cursor`, `limit`) returns **nothing**; `/admin/users`' `get` declares exactly two parameters,
   `page` and `per_page`. An undocumented query parameter is not a supported interface.
2. **[AUTHJS] cannot send it.** `PageParams` has no field for it (2b) and `listUsers` builds its
   query literally. Reaching it would mean hand-rolling a `fetch` against `/auth/v1/admin/users`.
3. **The only metadata key it touches is `full_name`** — a hard-coded JSON path. **There is no way,
   even server-side, to filter on a key such as `mal_user_id`.** So "lookup by `user_metadata`" is
   not merely un-exposed; it does not exist.
4. **It is a substring match, and on `email` a case-sensitive one** — `LIKE`, not `ILIKE`, despite
   the adjacent comment claiming case-insensitivity (the comment is about the JSON column). A
   synthetic-email probe through it would be a `%…%` scan, not an equality lookup.

### 2d. Pagination limits — 50 by default, and **no documented maximum** in the mode the SDK uses

**[GOTRUE]** `internal/api/pagination.go:16` and `:50–55`:

```go
const defaultPerPage = 50
```

```go
func paginate(r *http.Request) (*models.Pagination, error) {
	params := r.URL.Query()
	queryPage := params.Get("page")
	queryPerPage := params.Get("per_page")
	var page uint64 = 1
	var perPage uint64 = defaultPerPage
```

**`paginate` applies no ceiling at all** — it parses `per_page` as a `uint64` and passes it straight
to the query. **[GOTRUE-SPEC]** agrees and adds nothing: `per_page` is `type: integer`,
`minimum: 1`, `default: 50`, **no `maximum`**. **[SB-REF-LIST]**'s own example asks for
`perPage: 1000`.

A **1000 cap does exist**, but only in the cursor-pagination mode, `internal/api/pagination.go:21–23`:

```go
	defaultKeysetPerPage = 50
	maxKeysetPerPage     = 1000
```

and that mode is gated, `internal/api/admin.go:109–115`:

```go
func (a *API) useCursorPagination(r *http.Request) bool {
	if !a.config.Experimental.CursorPaginationEnabled {
		return false
	}
	query := r.URL.Query()
	return query.Get("page") == "" && query.Get("per_page") == ""
}
```

Two notes on that gate. It is **experimental and server-configured**, so this repo cannot turn it
on. And a latent hazard, flagged not resolved: because **[AUTHJS]** sends `page=&per_page=` as
*empty strings* when the caller passes no params (2b), `query.Get("page") == ""` is **true**, so a
project with the experimental flag enabled would silently serve cursor mode to a plain
`listUsers()` — whose `Link`-header parsing in `src/GoTrueAdminApi.ts:539–547` does
`parseInt(link.split(';')[0].split('=')[1].substring(0, 1))` and expects a `page=` query param.
Not reachable today; recorded so a future "enable cursor pagination" is not treated as free.

Each offset page also costs a `COUNT(*)` — `internal/models/user.go:911–912`:

```go
		err = q.Paginate(int(pageParams.Page), int(pageParams.PerPage)).All(&users) // #nosec G115
		pageParams.Count = uint64(q.Paginator.TotalEntriesSize)                     // #nosec G115
```

**So the affordability question answers itself mechanically:** a `listUsers` fallback is a full scan
of the users table in 50-to-1000-row pages with a count per page, matched in the function's memory.
For this app's user count that is cheap; it is cheap *because the table is small*, not because the
call is cheap, and it grows linearly with accounts. Nothing about it is a lookup.

### 2e. The one documented email-keyed route that returns a user — `POST /admin/generate_link`, with teeth

**[GOTRUE-SPEC]** `/admin/generate_link` (line 1671) documents a body requiring `type` and `email`,
a **200** described verbatim as

> description: User profile and generated link information.

a **404** described verbatim as

> description: There is no such user.

and a 422 whose description begins "Has multiple meanings: - User already exists". And the response
really does carry the whole user — **[GOTRUE]** `internal/api/mail.go`, the tail of
`adminGenerateLink`:

```go
	resp := GenerateLinkResponse{
		User:             *user,
		ActionLink:       url,
		EmailOtp:         otp,
		HashedToken:      hashedToken,
		VerificationType: params.Type,
		RedirectTo:       referrer,
	}
	return sendJSON(w, http.StatusOK, resp)
```

keyed on email at `internal/api/mail.go:74`:

```go
	user, err := models.FindUserByEmailAndAudience(db, params.Email, aud)
```

**This repo already calls that route** — `supabase/functions/mal-session-exchange/index.ts:34`.

**But it is an existence probe with side effects, and one of its types creates the user it was asked
about.** `internal/api/mail.go:76–87`:

```go
		if models.IsNotFoundError(err) {
			switch params.Type {
			case mail.MagicLinkVerification:
				params.Type = mail.SignupVerification
				params.Password, err = password.Generate(64, 10, 1, false, true)
				if err != nil {
					// password generation must always succeed
					panic(err)
				}
			case mail.RecoveryVerification, mail.EmailChangeCurrentVerification, mail.EmailChangeNewVerification:
				return apierrors.NewNotFoundError(apierrors.ErrorCodeUserNotFound, "User with this email not found")
			}
		}
```

Read as a lookup: **`type: 'magiclink'` is unsafe** — on a miss it rewrites itself to a signup and
goes on to **create** the account (`createdUser = true`, `a.signupNewUser(tx, signupUser)` in the
`SignupVerification` branch). **`type: 'recovery'` is the safe one**: it 404s with
`user_not_found` and creates nothing. It is still a write, though — `internal/api/mail.go:149–159`
sets `recovery_token` and `recovery_sent_at` on the row and inserts a one-time-token row:

```go
			user.RecoveryToken = hashedToken
			user.RecoverySentAt = &now
			terr = tx.UpdateOnly(user, "recovery_token", "recovery_sent_at")
```

**So for question 2:** no lookup by email, none by metadata; `listUsers` pages through everything
and matches client-side; and the only email-keyed read that returns a user is a password-recovery
link generation that mutates the row it finds — usable as an existence check, not as a lookup, and
`magiclink` must never be the type used for it.

---

## 3. Finding — MAL **does** document a refresh-token lifetime: **one month**

**[MAL-AUTH]**'s Overview table, verbatim, in order:

> Access Token lifetime
> One hour.
> Access Token data length
> Normally this value is around 1,000 bytes long.
> Refresh Token lifetime
> One month.
> Refresh Token data length
> Normally this value is around 1,000 bytes long.

and its "Refreshing an access token" section, verbatim:

> The expiration date of the new token you receive is one month from when you receive it.

**The answer to question 3 is therefore "yes, one month", not "undocumented".** The two statements
are consistent with each other and both are MAL's own text.

**One sentence further on, the page says the refresh itself re-arms the clock** — so a client that
refreshes at least once a month never reaches the limit; the month runs from issue, not from the
grant. **[MAL-AUTH]**, verbatim and consecutive:

> You can still use an old refresh token after obtaining a new one until it expires. However, it's
> highly recommended that you discard the old one once you successfully obtain the new one.
> You can refresh an access token anytime, but once a new one is issued, the old one is revoked
> automatically.

**Those two sentences are in tension and the page does not resolve it**: the first says an old
refresh token keeps working until expiry, the second that "the old one is revoked automatically"
once a new one issues — and the second never says which token "the old one" is. Reported, not
resolved. Also note what is *not* on the page: the string `revok` occurs **once**, in that sentence,
and **no token-revocation endpoint is documented anywhere** — the table of contents runs Overview →
Under development → Client registration → the six authorization steps → token requests → refreshing
→ Call MyAnimeList API, and no more.

### 3a. The page contradicts itself about the **access**-token lifetime

The table says "Access Token lifetime / One hour." Its own example response, verbatim from the
"Response to token requests" section:

> {
> "token_type": "Bearer",
> "expires_in": 2415600,
> "access_token": "ACCESS_TOKEN",
> "refresh_token": "REFRESH_TOKEN"
> }

**2,415,600 seconds is 671 hours — 27 days and 23 hours, i.e. 28 days minus one hour — not one
hour.** Both numbers are on the same page, neither acknowledges the other, and nothing here decides
which the server does. **Consequence for us: never hard-code an access-token lifetime from this
page.** Trust `expires_in` from the token response, which is what a correct client does anyway.
(This reading did not inspect how `supabase/functions/_shared/malAuth.ts` stores expiry; that is a
code question, not a vendor one.)

### 3b. What this means for the question that was actually asked

`prd/38` q1 framed the choice as "this failure fires for anyone away a month" versus "only on an
explicit revoke". **The documented one-month refresh-token lifetime settles it toward the first**:
once a month passes without a successful refresh, the stored refresh token is expired by MAL's own
rule, and the user's next appearance is a fresh "Continue with MyAnimeList" OAuth — the path that
reaches `createUser`. **Re-entry through the sign-in path is routine, not exceptional.** This is the
reading's consequence, drawn from the quoted lifetime; it is not a sentence MAL wrote, and the app's
own refresh cadence (which this reading did not examine) is the other half of whether a month ever
elapses.

---

## What this reading does **not** settle

Stated so none of it is mistaken for answered:

- **What the hosted Supabase Auth server ran on 2026-11-18.** Finding 1e narrows it to "every v2
  since 2021 behaves the same", which is as close as source-reading gets.
- **Whether MAL's server honours its own documented numbers.** 3a shows the page disagreeing with
  itself; only observation could settle it, and no call was made.
- **What `mal-oauth-callback` should do with the 422.** That is `prd/38`'s decision, not a vendor
  fact. This file supplies the three inputs: the error is unambiguous and machine-detectable (1c),
  no lookup-by-email exists to recover the user id cleanly (2a–2d), and the sign-in path is one a
  returning user hits on a monthly cadence (3b).
