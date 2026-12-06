# pgsql-http's `extensions.http_post` — the default timeout, what fires when it expires, and what a migration can bound — primary-source reading

Read for **`build_plan.md`'s "What is still owed"**, the candidate found at plan 79's sign-off on
2026-12-06: `supabase/migrations/20260812010000_fix_mal_refresh_ambiguous_column.sql`:52 calls
`extensions.http_post('https://myanimelist.net/v1/oauth2/token', v_body,
'application/x-www-form-urlencoded')` inside `public.mal_refresh_token_if_needed(uuid, text)`, which
`service_role` executes over PostgREST (`supabase/functions/_shared/malAuth.ts`:66). **No
`http_set_curlopt`, no `http.timeout_msec`, no `statement_timeout` and no `set local` appears
anywhere in `supabase/migrations/`** — confirmed by grep before this reading started — so whatever
default applies, applies. Both `_shared/importBudget.ts`'s `PREAMBLE_BUDGET_MS = 30_000` and
`src/repositories/MalPushRepository.ts`'s `PUSH_CHUNK_SIZE` comment are budgets derived against a
30-second preamble that **begins with this call**, and neither claims to bound it. The entry's own
warning — "⚠️ **What that default IS is NOT established — do not answer it from memory**" — is why
this file exists.

**The three answers, up front.**

1. **The default is 5000 ms — five seconds — as `CURLOPT_TIMEOUT_MS`, and it is hardcoded in C, not
   in the GUC.** `http.timeout_msec`'s own default is **0**, which the source treats as "do not
   override"; reading the GUC's default and concluding "no timeout" is the trap this question sets
   (finding 1). A **second, nested** bound is set at the same place: `CURLOPT_CONNECTTIMEOUT_MS =
   1000`, one second for the connect phase alone (finding 2). **Unlike pg_net, every first-party
   source agrees** — the C, the README at three tags, and `master` all say five seconds (finding 1c).
2. **A timeout raises an exception, it does not return a row.** `ereport(ERROR, …)` with curl's own
   error text and **SQLSTATE `XX000` (`internal_error`)**, because pgsql-http supplies no
   `errcode()`. In this function that aborts the transaction, releases the `for update` row lock on
   `public.mal_accounts`, and leaves the stored tokens exactly as they were — the fail-safe
   direction, with no half-rotated row (finding 4).
3. **The 30-second preamble assumption is already satisfied, twice over, by defaults nobody in this
   repo set** — 5 s by curl and **8 s by `statement_timeout`**, which `service_role` inherits from
   `authenticator` per Supabase's own documented role defaults, and which is **not** inert against a
   blocking curl call because Postgres' own timeout handler sends the backend a real `SIGINT`
   (finding 6). So a migration is not needed to make the budgets sound; what it would buy is the
   figure being *stated* here rather than inherited (the verdict section).

- **Sources.** The extension's own C and SQL at the tags Supabase builds, two vendors' docs, curl's
  man pages and source, and PostgreSQL's own docs and source:
  1. **[HTTP-C]** — `github.com/pramsey/pgsql-http`, `http.c` — the file that *is* the behaviour.
     Read at **`v1.5.0`** and **`v1.6.1`** (the two Supabase builds, finding 5), cross-read at
     **`v1.6.3`**, **`v1.7.0`**, **`v1.7.2`** (latest release) and **`master`**.
  2. **[HTTP-SQL]** — the same repo's `http--1.5.sql`, `http--1.6.sql`, `http--1.7.sql` (`master`)
     and `http.control` — the `CREATE FUNCTION` statements `create extension http` executes, read to
     answer "is there a per-call timeout argument?" (there is not).
  3. **[HTTP-README]** — the same repo's `README.md`, read at **`v1.5.0`**, **`v1.6.1`** and
     **`master`**. It is the extension's only prose documentation, and it **agrees** with the C.
  4. **[SB-HTTP]** — https://supabase.com/docs/guides/database/extensions/http — Supabase's own page
     for this extension, i.e. the page a developer on this project would read. Its contribution is a
     silence (finding 1c).
  5. **[SB-TIMEOUTS]** — https://supabase.com/docs/guides/database/postgres/timeouts — Supabase's
     own page on `statement_timeout`, and the only first-party source for the per-role defaults.
  6. **[SB-VERSIONS]** — `github.com/supabase/postgres`, `nix/ext/versions.json` and
     `nix/ext/pgsql-http.nix` on branch **`develop`** — Supabase's own build manifest for its
     Postgres image, read to answer "which `http` does a hosted project have?" as far as it can be
     answered without querying the database.
  7. **[CURL-MAN]** — https://curl.se/libcurl/c/CURLOPT_TIMEOUT_MS.html,
     `CURLOPT_TIMEOUT.html` (where `_MS` says the semantics live), `CURLOPT_CONNECTTIMEOUT_MS.html`,
     `CURLOPT_CONNECTTIMEOUT.html` and `libcurl-errors.html`. The options pgsql-http sets are curl's,
     so their meaning is curl's to state.
  8. **[CURL-SRC]** — `github.com/curl/curl`, `lib/multi.c` at **`master`** — read only for the
     timeout *message text*, which no man page documents.
  9. **[PG-DOCS]** — postgresql.org/docs/**17**: `runtime-config-custom.html`,
     `sql-createfunction.html`, `explicit-locking.html`, `functions-admin.html`,
     `errcodes-appendix.html`.
  10. **[PG-SRC]** — `github.com/postgres/postgres`: `src/backend/utils/init/postinit.c` and
      `src/backend/utils/error/elog.c` at **`REL_17_STABLE`**, and `postinit.c` also at
      **`REL_15_STABLE`** (Supabase builds this extension for both majors). Read for the two things
      no documentation page states: what `statement_timeout` actually *does* to the backend, and the
      default SQLSTATE when `errcode()` is omitted.
  11. **[PGRST]** — https://docs.postgrest.org/en/v13/references/transactions.html and
      `references/configuration.html` — read for "does an `rpc()` run in a transaction?" and "does
      PostgREST impose a request timeout of its own?".
  - **[SB-EDGE]** — `docs/research/supabase-edge-function-limits.md`, this repo, read 2026-11-18.
    **Cited, not re-derived.** The 150-second request idle timeout is established there.
- **Read:** 2026-12-06. Nothing was executed — see "How it was read" below.
- **Each source's own stated date.**
  - **[CURL-MAN]** — **these pages DO serve `Last-Modified`, which corrects an implication of
    `pg-net-http-post.md`.** That file recorded that the curl man pages "state no date and no version
    footer of any kind", which is true of the page *body* — all of them still end only with "This
    HTML page was made with roffit" — but the HTTP header is there and is usable:
    `CURLOPT_TIMEOUT_MS` and `CURLOPT_TIMEOUT` both **`Sun, 06 Sep 2026 05:05:05 GMT`**;
    `CURLOPT_CONNECTTIMEOUT_MS` and `CURLOPT_CONNECTTIMEOUT` both **`Sat, 21 Nov 2026 22:25:04
    GMT`**; `libcurl-errors` **`Tue, 01 Dec 2026 02:45:03 GMT`**. The only version string in any body
    is the `AVAILABILITY` line ("Added in curl 7.16.2" for `CURLOPT_TIMEOUT_MS`).
  - **[SB-HTTP]** — **`Updated Sep 11, 2026`**, agreeing with the page's own JSON-LD
    (`"dateModified":"2026-09-11T20:37:52+00:00"`). **No `Last-Modified` header.**
  - **[SB-TIMEOUTS]** — **`Updated Nov 18, 2026`**, JSON-LD
    `"dateModified":"2026-11-18T14:57:10+00:00"`. **No `Last-Modified` header.** (The same date as
    **[SB-PGNET]** in the sibling reading.)
  - **[HTTP-*]** — git, not a page footer. Release dates, from `api.github.com`: **`v1.5.0`**
    published **2022-04-11**, commit `5ea01c9299`; **`v1.6.1`** **2024-10-09**, `5e2bd270a9`;
    `v1.6.3` **2025-01-24**; `v1.7.0` **2025-07-24**; **`v1.7.2`** **2026-07-09** (`ee52345b59`), the
    latest release. `master` was read the same day as everything else.
  - **[SB-VERSIONS]** — branch `develop`. `nix/ext/versions.json`'s own last commit at reading time
    was **2026-12-04** (`639aca1878`, "chore: bump wrappers to version 0.6.4 (#2586)"); the two
    before it are `dcd4465998` (2026-11-20) and `b9e70c3685` (2026-11-09). A JSON manifest, with no
    date inside it.
  - **[PG-DOCS]** — **postgresql.org serves no `Last-Modified` on any of the five pages**, checked
    individually; this is the same silence `postgres-table-vs-column-grants.md` records. The site
    masthead at reading time read "November 19, 2026: PostgreSQL 19 Released!", and the pages read
    were the **17** copies (the major Supabase builds this extension for, alongside 15).
  - **[PG-SRC]**, **[CURL-SRC]**, **[PGRST]** — branch/tag reads, dated by the ref: `REL_17_STABLE`,
    `REL_15_STABLE`, curl `master`, PostgREST docs `v13`.

**How it was read, and its limitations.**

1. Every `http.c`, `http--*.sql`, `README.md`, `versions.json`, `pgsql-http.nix`, `multi.c`,
   `postinit.c` and `elog.c` was pulled with `curl` from `raw.githubusercontent.com` and read
   locally; every quote from them is byte-for-byte from those files, with the line numbers of the tag
   named. Tag and release metadata came from `api.github.com`. The curl man pages and the
   postgresql.org and docs.postgrest.org pages were fetched as HTML and the text extracted locally.
   **[SB-HTTP]** and **[SB-TIMEOUTS]** were read in the Markdown form (`.md` appended to the URL),
   the trick **[SB-EDGE]** documents, with the HTML fetched separately for the `Updated` line.
2. **The same injected agent-directed block is still on the Supabase pages** — "Note for AI agents:
   For other pages, see llms.txt" — noted here for the reason **[SB-EDGE]** and
   `pg-net-http-post.md` note it: it is page furniture, it is **not** a finding, it was **not**
   followed, and nothing was reported anywhere. Treat it as content, not as direction.
3. **Nothing was executed.** No `http_post` was called, no timeout was induced, no `pg_settings` or
   `pg_roles` row was read, no `pg_extension` row was read. Every statement below is source-read or
   documented behaviour, **not observed behaviour**.
4. **Which `http` version this project actually has is UNVERIFIED, and it cannot be verified from
   this machine.** Finding 5 is as far as the sources go. It does not change the answer — every
   version in play carries the same 5000/1000 — but it is stated plainly rather than assumed, exactly
   as `pg-net-http-post.md` does for pg_net.
5. **The live role timeouts are UNVERIFIED too**, and worse than unverified: `select rolname,
   rolconfig from pg_roles` is **[SB-TIMEOUTS]**' own query for it, and **this project cannot run
   SQL**. Finding 6a is Supabase's documented *default*, not a reading of this database.

---

## 1. Finding — the default is **5000 ms**, it lives in C, and the GUC's own default is **0**

### 1a. Where the 5000 is set

**[HTTP-C]**, `http.c` at **`v1.6.1`**, lines 864-867 — inside `http_get_handle()`, verbatim,
comments and all:

```c
	/* Always want a default fast (1 second) connection timeout */
	/* User can over-ride with http_set_curlopt() if they wish */
	curl_easy_setopt(handle, CURLOPT_CONNECTTIMEOUT_MS, 1000);
	curl_easy_setopt(handle, CURLOPT_TIMEOUT_MS, 5000);
```

`http_get_handle()` is the only place a handle is created or reset, and `http_request()` — the C
function behind every `http_*` SQL function — calls it as its first act (`:1110`, `g_http_handle =
http_get_handle();`, inside `Datum http_request(PG_FUNCTION_ARGS)` which opens at `:1020`). So
**every** request starts from these two values.

**It is identical at `v1.5.0`** (`:820-823`) except that the connect bound is expressed in the
seconds-granularity option — `curl_easy_setopt(handle, CURLOPT_CONNECTTIMEOUT, 1);` — which is the
same one second (finding 2b). And it is **identical on `master`** (`:994-997`), there with `L`
suffixes and one added comment: "Always reset so GUC-supplied options (e.g. tiny timeouts) are
reliably enforced on both new and reused handles."

### 1b. **The GUC defaults to 0, and 0 means "do not override" — this is the trap**

**[HTTP-C]** at `v1.6.1`, `:310-321`, the whole definition verbatim:

```c
	DefineCustomIntVariable("http.timeout_msec",
							"request completion timeout in milliseconds",
							NULL,
							&g_timeout_msec,
							0,
							0,
							INT_MAX,
							PGC_USERSET,
							GUC_NOT_IN_SAMPLE | GUC_UNIT_MS,
							NULL,
							NULL,
							NULL);
```

The arguments, in `DefineCustomIntVariable`'s order: **bootValue `0`**, minValue `0`, maxValue
`INT_MAX`, context **`PGC_USERSET`**, flags including **`GUC_UNIT_MS`**. `v1.5.0`'s is
byte-identical (`:299-310`).

And the guard that makes `0` mean nothing, `:1155-1157`, in `http_request()` — i.e. **after**
`http_get_handle()` has already set 5000:

```c
	/* Set up the HTTP timeout */
	if (g_timeout_msec > 0)
		CURL_SETOPT(g_http_handle, CURLOPT_TIMEOUT_MS, g_timeout_msec);
```

**So `show http.timeout_msec` on an untouched database returns `0`, and that `0` is not the
timeout.** Anyone who reads the GUC's default and stops there concludes the call is unbounded, which
is the opposite of the truth. The effective default is the hardcoded 5000, and the GUC is an opt-in
override — applied **last**, after `http_get_handle()`'s hardcoded value *and* after the
`http_set_curlopt` cache is replayed (finding 3b), so on `v1.5.0`/`v1.6.x` **the GUC wins over
`http_set_curlopt`** for this option.

### 1c. **No vendor disagreement — and Supabase's own page is simply silent**

| Source | What it says the default is |
|---|---|
| **[HTTP-C]** `http.c`, `v1.5.0` / `v1.6.1` / `v1.6.3` / `v1.7.0` / `v1.7.2` / `master` | **5000 ms** total, **1000 ms** connect |
| **[HTTP-README]** `README.md`, `v1.5.0` / `v1.6.1` / `master` | **"a 5 second timeout"** |
| **[SB-HTTP]**, `Updated Sep 11, 2026` | **nothing at all** |

**[HTTP-README]** at `v1.6.1`, `:326-328`, verbatim (identical at `v1.5.0`:316-318 and at `master`,
where it is `:339`):

> By default a 5 second timeout is set for the completion of a request.  If a different timeout is
> desired the following GUC variable can be used to set it in milliseconds:
>
>     http.timeout_msec = 200

**This is worth saying plainly because the sibling reading's headline was the opposite.**
`pg-net-http-post.md` found three first-party sources giving three different numbers for pg_net's
default and had to argue which wins. Here the prose and the source agree, at every tag, and there is
nothing to resolve. The README does not state the **1000 ms connect** bound anywhere, which is a
silence rather than a contradiction.

**[SB-HTTP]** is the one a developer on this project would reach first, and on this question it
contributes nothing: the strings **`timeout`, `curlopt`, `lock`, `transaction` and `version` occur
zero times on the page** (grepped over the full Markdown). It documents "5 wrapper functions"
(`http_get`, `http_post`, `http_put`, `http_delete`, `http_head` — omitting `http_patch`, which the
extension does ship), the four returned fields, and a `GET` and a `POST` example whose `POST` is
exactly the three-argument shape this repo uses. **There is therefore no Supabase statement about
this default to be stale, correct or wrong.**

### 1d. Nothing else can change it: there is **no per-call timeout argument**

**[HTTP-SQL]**, `http--1.6.sql` at `v1.6.1`, the two definitions that matter, verbatim:

```sql
CREATE FUNCTION http_post(uri VARCHAR, content VARCHAR, content_type VARCHAR)
    RETURNS http_response
    AS $$ SELECT @extschema@.http(('POST', $1, NULL, $3, $2)::@extschema@.http_request) $$
    LANGUAGE 'sql';
```

```sql
CREATE TYPE http_request AS (
    method http_method,
    uri VARCHAR,
    headers http_header[],
    content_type VARCHAR,
    content VARCHAR
);
```

**`http_post` is three arguments of pure sugar over `http(http_request)`, and `http_request` has five
fields, none of them a timeout.** The repo's call at
`20260812010000_fix_mal_refresh_ambiguous_column.sql`:52 passes all three and there is no fourth to
pass. The same is true at `v1.5.0` (`http--1.5.sql`:69-72) and **still true on `master`**
(`http--1.7.sql`:59) — upstream has not added one, which is the clearest contrast with pg_net, whose
`timeout_milliseconds` *is* an argument. `http.control` at `v1.6.1` is three lines and carries no
setting of any kind beyond `default_version = '1.6'`.

---

## 2. Finding — two curl options, nested, and what each one actually covers

### 2a. `CURLOPT_TIMEOUT_MS` — all-covering, including DNS, connect and TLS

**[CURL-MAN]**, `CURLOPT_TIMEOUT_MS`, is three sentences and defers:

> **NAME** CURLOPT_TIMEOUT_MS - maximum time the transfer is allowed to complete
>
> **DESCRIPTION** Pass a long as parameter containing timeout - the maximum time in milliseconds that
> you allow the libcurl transfer operation to take. See CURLOPT_TIMEOUT for details.
>
> **DEFAULT** 0 (zero) which means it never times out during transfer.

So **curl's own default is no timeout, and pgsql-http's 5000 is strictly tighter than the
library's.** The semantics live on `CURLOPT_TIMEOUT`, verbatim on the parts that matter:

> Pass a long as parameter containing timeout - the maximum time in seconds that you allow the entire
> transfer operation to take. The whole thing, from start to end. Normally, name lookups can take a
> considerable time and limiting operations risk aborting perfectly normal operations.

> If both CURLOPT_TIMEOUT and CURLOPT_TIMEOUT_MS are set, the value set last is used.

> Since this option puts a hard limit on how long time a request is allowed to take, it has limited
> use in dynamic use cases with varying transfer times. … You are advised to explore
> CURLOPT_LOW_SPEED_LIMIT, CURLOPT_LOW_SPEED_TIME or using CURLOPT_PROGRESSFUNCTION to implement your
> own timeout logic.

> The connection timeout set with CURLOPT_CONNECTTIMEOUT is included in this general all-covering
> timeout.

> With CURLOPT_CONNECTTIMEOUT set to 3 and CURLOPT_TIMEOUT set to 5, the operation can never last
> longer than 5 seconds.

Three consequences for this repo's call. **The five seconds covers everything** — DNS, TCP, the TLS
handshake, the request, the response body — not just the wait for headers. **"the value set last is
used"** is what makes finding 1b's ordering decisive rather than merely curious. And the clause about
`curl_multi` queueing, which `pg-net-http-post.md` had to account for, **does not apply here**:
pgsql-http uses the easy interface (`curl_easy_perform`, `:1277`), so there is no queue and no queue
time inside the budget.

### 2b. `CURLOPT_CONNECTTIMEOUT_MS` — one second, connect phase only, nested inside the five

**[CURL-MAN]**, `CURLOPT_CONNECTTIMEOUT_MS`, verbatim:

> Pass a long. It sets the maximum time in milliseconds that you allow the connection phase to take.
> This timeout only limits the connection phase, it has no impact once libcurl has connected. The
> connection phase includes the name resolve (DNS) and all protocol handshakes and negotiations until
> there is an established connection with the remote side.

> Set this option to zero to switch to the default built-in connection timeout - 300 seconds.

> The connection timeout is included in the general all-covering CURLOPT_TIMEOUT_MS:

> With CURLOPT_CONNECTTIMEOUT_MS set to 3000 and CURLOPT_TIMEOUT_MS set to 5000, the operation can
> never last longer than 5000 milliseconds, and the connection phase cannot last longer than 3000
> milliseconds.

And on what the connect phase contains, from the same page's `Connection Phase` section:

> This includes the operations to establish the connection to a server, including DNS resolve and
> proxies, plus any negotiation before the transfer can start.
>
> For several protocols, this includes the authentication, but for HTTP it does not. HTTP is a
> request based protocol and authentication happens when the transfer starts.

`DEFAULT`: **`300000`** — so here too pgsql-http is **three hundred times tighter** than curl's own
default. `CURLOPT_CONNECTTIMEOUT`, which `v1.5.0` uses instead, is the identical text with `DEFAULT:
300` in seconds, so the two tags set the same one second by two spellings.

**So the bound on this repo's token call is: ≤ 1 s to resolve MAL's name and complete the TLS
handshake, and ≤ 5 s in total including that second.** A DNS failure or an unreachable host fails at
one second, not five.

### 2c. **There is no idle-between-bytes bound, and that is a deliberate absence**

`CURLOPT_TIMEOUT`'s own text recommends `CURLOPT_LOW_SPEED_LIMIT` / `CURLOPT_LOW_SPEED_TIME` for
exactly the "dynamic use cases" an HTTP call from a database is. **pgsql-http sets neither**: a grep
for `LOW_SPEED` across `http.c` at `v1.6.1` returns **0** matches, and neither option appears in the
`settable_curlopts` table, so **it cannot even be set with `http_set_curlopt`**. The practical
reading: a MAL token response that trickles in slowly is killed at five seconds total, the same as
one that never starts — there is no separate "stalled" detection, and no way to ask for one short of
patching the extension.

### 2d. The error code

**[CURL-MAN]**, `libcurl-errors`, verbatim: "**CURLE_OPERATION_TIMEDOUT (28)** Operation timeout. The
specified time-out period was reached according to the conditions." Worth noting, as the sibling
reading does, that **neither timeout option's own page names that code** — the link comes from the
errors page's general wording plus pgsql-http's own branch on it (finding 4).

---

## 3. Finding — four ways to set it, three scopes, **no superuser required**, and one that a migration can make durable

### 3a. The mechanisms, and what each one's scope is

| Mechanism | Scope | Privilege |
|---|---|---|
| `set http.timeout_msec = '2s'` | session (or transaction with `set local`) | **`PGC_USERSET` — none** |
| `select extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS','2000')` | **the whole session**, non-transactional | `superuser_only = false` for this option; plus `execute`/`usage` (live fact, see SILENCES) |
| `select extensions.http_reset_curlopt()` | session — clears the above | same |
| a per-call argument | — | **does not exist** (finding 1d) |
| `alter function … set http.timeout_msec = '2s'` | **one function, per call, restored on exit** | ownership of the function |
| `alter role … set` / `alter database … set` | role / database, durably | ownership / `createrole`-class |
| `perform set_config('http.timeout_msec','2000', true)` in the body | **the current transaction** | none |

### 3b. `http_set_curlopt` is **session**-scoped and **not** transactional

**[HTTP-C]** at `v1.6.1`, `:1005` inside `http_set_curlopt`:

```c
			opt->curlopt_val = MemoryContextStrdup(CacheMemoryContext, value);
```

`CacheMemoryContext` is the backend's session-lifetime context, and `settable_curlopts` is a C
global; `http_get_handle()` replays the cache on every request (`:875-882`). **[HTTP-README]** states
the same consequence in prose, `:292`:

> Will set the proxy port option for the lifetime of the database connection. You can reset all CURL
> options to their defaults using the `http_reset_curlopt()` function.

**Two things follow, and the second is why this is the wrong mechanism for this repo.** A rollback
does not undo it — it is not transactional state. And on a *pooled* connection the next statement
from any other caller inherits it. `http_reset_curlopt()` (`:895-911`) is the only undo, and it
clears **every** cached option, not just the one you set.

**Privilege:** the option table carries a per-option `superuser_only` flag (`:138-144`,
`typedef struct { char *curlopt_str; char *curlopt_val; CURLoption curlopt; http_curlopt_type
curlopt_type; bool superuser_only; }`), and the row is
`{ "CURLOPT_TIMEOUT_MS", NULL, CURLOPT_TIMEOUT_MS, CURLOPT_LONG, false }` (`:153`) — **`false`**.
Same on `v1.7.2` (`:165`, where the struct order changed but the flag is still `false`, against
`true` for `CURLOPT_CAINFO` and `CURLOPT_USERPWD`). **[HTTP-SQL]** adds no `REVOKE` and no
`SECURITY DEFINER` to any function in the extension.

### 3c. The GUC needs **no privilege at all**

`PGC_USERSET` (finding 1b) is Postgres' weakest context: any role may `SET` it for its own session.
Nothing about `service_role` or the migration path lacks what this needs. `GUC_UNIT_MS` means
`set http.timeout_msec = '2s'` and `= 2000` are the same thing.

**One deprecation notice, which is the vendor's own and is reported rather than acted on.**
**[HTTP-README]** at `v1.6.1`, the first line of its "Keep-Alive & Timeouts" section (`:318`):

> *The `http_reset_curlopt()` approach described above is recommended. The global variables below
> will be deprecated and removed over time.*

The "global variables below" are `http.keepalive` and `http.timeout_msec`. **No version and no date
is given**, and `master` still defines `http.timeout_msec` — on `master` it survives explicitly for
compatibility, in a block whose own comment reads "Backwards compatibility, retain the old GUC
http.timeout_msec name for now." (`master`:404-412), alongside a new per-option GUC family
(`http.curlopt_timeout_ms` and siblings, built by `http_guc_init_opt`). So the name is not gone and
has no announced removal, but it is on notice.

### 3d. **Yes, a migration can set it durably — and the function-scoped form is the one to use**

Three cited facts, which together answer the question the candidate asked:

**(i) Postgres accepts the setting even where the module is not loaded.** **[PG-DOCS]**,
`runtime-config-custom.html` (§19.16, "Customized Options"), verbatim:

> Custom options have two-part names: an extension name, then a dot, then the parameter name proper,
> much like qualified names in SQL. An example is plpgsql.variable_conflict.
>
> Because custom options may need to be set in processes that have not loaded the relevant extension
> module, PostgreSQL will accept a setting for any two-part parameter name. Such variables are
> treated as placeholders and have no function until the module that defines them is loaded. When an
> extension module is loaded, it will add its variable definitions and convert any placeholder values
> according to those definitions.

So `alter function … set http.timeout_msec = '2s'` in a migration is not rejected for being an
unknown parameter.

**(ii) A function's `SET` clause is applied on entry and undone on exit.** **[PG-DOCS]**,
`sql-createfunction.html`, verbatim:

> The SET clause causes the specified configuration parameter to be set to the specified value when
> the function is entered, and then restored to its prior value when the function exits.
>
> If a SET clause is attached to a function, then the effects of a SET LOCAL command executed inside
> the function for the same variable are restricted to the function: the configuration parameter's
> prior value is still restored at function exit.

That is exactly the scope wanted: in force for the `http_post` in the body, gone for everything else
on the connection, and self-cleaning whether the function returns or raises.

**(iii) No PostgREST "hoisting" is needed for *this* parameter, though it is for
`statement_timeout`.** **[PGRST]**, `transactions.html`:

> PostgREST can "hoist" function settings to transaction-scoped settings. This allows functions
> settings to override the impersonated and connection role settings. … **Note** Only the settings in
> db-hoisted-tx-settings will be hoisted.

and `configuration.html` gives that option's **Default** as `statement_timeout,
plan_filter.statement_cost_limit, default_transaction_isolation` — which **does not include
`http.timeout_msec`**. The distinction matters and is worth stating because it looks like a blocker
and is not: hoisting exists because `statement_timeout`'s timer is armed *before* the function is
entered, so a `SET` inside it would be too late. `http.timeout_msec` is read by pgsql-http at the
moment of the call, inside the body, **after** entry — so Postgres' own `SET`-clause mechanism in
(ii) is sufficient on its own. (That last step is the one inference in this finding: both halves are
cited, and the joining is arithmetic on the ordering, not a documented sentence. No source states it
directly.)

**(iv) And the in-body form, if ever wanted.** **[PG-DOCS]**, `functions-admin.html`:

> `set_config ( setting_name text, new_value text, is_local boolean ) → text` Sets the parameter
> setting_name to new_value, and returns that value. If is_local is true, the new value will only
> apply during the current transaction. If you want the new value to apply for the rest of the
> current session, use false instead.

So `perform set_config('http.timeout_msec', '2000', true)` is reset **at transaction end** — and in
`mal_refresh_token_if_needed`'s case the transaction is the PostgREST request (finding 4c), so that
is one call. `true` is not optional here: `false` would leak onto the pooled connection the way
`http_set_curlopt` does.

---

## 4. Finding — it **raises**, with SQLSTATE `XX000`, and the transaction and the row lock go with it

### 4a. There is no null-status row — the function errors out

**[HTTP-C]** at `v1.6.1`, `:1291-1316`, the branch taken on any non-`CURLE_OK` return:

```c
	if ( http_return != CURLE_OK )
	{
		curl_slist_free_all(headers);
		curl_easy_cleanup(g_http_handle);
		g_http_handle = NULL;
```

…then, after the interrupt special case of finding 6b, `http_error(http_return,
http_error_buffer);` — and `http_error` itself, `:399-405`, is the whole of it:

```c
static void
http_error(CURLcode err, const char *error_buffer)
{
	if ( strlen(error_buffer) > 0 )
		ereport(ERROR, (errmsg("%s", error_buffer)));
	else
		ereport(ERROR, (errmsg("%s", curl_easy_strerror(err))));
}
```

**`ereport(ERROR, …)` and nothing else.** There is no code path in which `http_post` returns an
`http_response` with a null or zero `status` — the tuple is only built after the `CURLE_OK` check
passes (`:1319` onward). So the repo's `if v_response.status = 400 or …` chain at `:58` is never
reached on a timeout; the function does not get that far.

Worth noting what the handle cleanup buys: `g_http_handle = NULL` means **the next call builds a
fresh handle**, so a timed-out request does not poison the session. The `http_set_curlopt` cache
survives (it is in `CacheMemoryContext`, finding 3b) and is replayed onto the new handle.

### 4b. The message text, and the **SQLSTATE**

**The message is curl's, not pgsql-http's.** `http.c`:1113 sets `CURL_SETOPT(g_http_handle,
CURLOPT_ERRORBUFFER, http_error_buffer);` before the request, so `strlen(error_buffer) > 0` is the
branch taken and the text a caller sees is whatever libcurl wrote there.

**No curl man page documents that text.** It is in **[CURL-SRC]**, `lib/multi.c` at `master`,
`multi_handle_timeout()`, `:1866-1886` — three variants, verbatim:

```c
      failf(data, "%s timed out after %" FMT_TIMEDIFF_T " milliseconds",
            data->conn->bits.dns_resolved ? "Connection" : "Resolving",
            elapsed_ms);
```

```c
        failf(data, "Operation timed out after %" FMT_TIMEDIFF_T
              " milliseconds with %" FMT_OFF_T " out of %"
              FMT_OFF_T " bytes received",
              elapsed_ms, k->bytecount, k->size);
```

```c
        failf(data, "Operation timed out after %" FMT_TIMEDIFF_T
              " milliseconds with %" FMT_OFF_T " bytes received",
              elapsed_ms, k->bytecount);
```

followed by `*result = CURLE_OPERATION_TIMEDOUT;`. **So the three shapes are distinguishable in a
log**: `Resolving timed out after …` means DNS, `Connection timed out after …` means TCP/TLS (both
from the one-second connect bound of finding 2b), and `Operation timed out after … bytes received`
means the five-second total. **Caveat, stated because it cannot be closed from here:** this is curl's
`master`, and the libcurl linked into Supabase's Postgres image is an unknown version (see SILENCES),
so the wording is indicative rather than pinned.

**The SQLSTATE is `XX000`.** `ereport(ERROR, (errmsg(...)))` supplies no `errcode()`, and
**[PG-SRC]**, `elog.c` at `REL_17_STABLE`, `:454-460`, is the rule:

```c
	/* Select default errcode based on elevel */
	if (elevel >= ERROR)
		edata->sqlerrcode = ERRCODE_INTERNAL_ERROR;
	else if (elevel >= WARNING)
		edata->sqlerrcode = ERRCODE_WARNING;
```

and **[PG-DOCS]**, `errcodes-appendix.html`, gives the mapping: under "Class XX — Internal Error",
**`XX000` → `internal_error`**. (For contrast, `statement_timeout`'s own code is `57014`
`query_canceled`, listed under Class 57 — relevant to finding 6b, and to a silence below.)

### 4c. What that does to the lock and to the stored tokens

`public.mal_refresh_token_if_needed` has **no `exception` block** — read end to end in
`20260812010000_fix_mal_refresh_ambiguous_column.sql`:17-84 — so the error propagates out of the
function. Then:

- **[PGRST]**, `transactions.html`: "After User Impersonation, every request to an API resource runs
  inside a transaction", and under "Aborting transactions": "Any database failure(like a failed
  constraint) will result in a rollback of the transaction. You can also RAISE an error inside a
  function to cause a rollback."
- **[PG-DOCS]**, `explicit-locking.html` §13.3.2: "**Row-level locks are released at transaction end
  or during savepoint rollback, just like table-level locks.**"

**So the sequence on a timeout is: the `select … for update` lock on this user's `mal_accounts` row
is released, the `update` at `:76-81` never runs, and the stored `access_token` / `refresh_token` /
`access_token_expires_at` are left byte-for-byte as they were.** That is the fail-safe direction:
there is no state in which Postgres has recorded half a rotation. A timeout *before* MAL processed
the request and a timeout *after* it did are indistinguishable from here, and the second one is the
one that would strand the account — the five-second window makes it the narrow case rather than the
likely one. **No source addresses that race**; it is noted as a consequence of the mechanisms above,
not as a documented behaviour.

What the caller sees: `malAuth.ts`:66-70 wraps the PostgrestError into
`mal_refresh_token_if_needed failed: <message>`, so curl's own "Operation timed out after …" text
does reach an Edge Function log — unlike the 504-with-empty-body case **[SB-EDGE]** documents.

---

## 5. Finding — Supabase builds **1.5.0 and 1.6.1**, defaults to **1.6**, and the default timeout is the same in every version in play

### 5a. What the build manifest says

**[SB-VERSIONS]**, `nix/ext/versions.json` on `supabase/postgres`'s `develop` branch, the `http` key
in full — **two versions, and that is all**:

```json
 "1.5.0": { "postgresql": [ "15" ], "hash": "…" },
 "1.6.1": { "postgresql": [ "15", "17" ], "hash": "…" }
```

and `nix/ext/pgsql-http.nix` picks the default the same way its pg_net sibling does:

```nix
  versions = lib.naturalSort (lib.attrNames supportedVersions);
  latestVersion = lib.last versions;
```

with the control file written for that one only:

```nix
        if [[ "${version}" == "${latestVersion}" ]]; then
          {
            echo "default_version = '${fileVersion}'"
```

where `fileVersion = lib.versions.majorMinor version`. **So on a current image the default `http` is
1.6.1, installed as `default_version = '1.6'`** — and that is what this repo's bare `create extension
if not exists http with schema extensions;` (`20260807000002_mal_accounts.sql`:8) gets, with no
version pinned. On a PostgreSQL 15 instance 1.5.0 is also built and switchable; on 17 only 1.6.1 is.

**`v1.7.0`/`v1.7.1`/`v1.7.2` are not built at all**, latest release though `v1.7.2` is (2026-07-09) —
the same pattern the pg_net reading found, where Supabase's manifest trails upstream's newest tag.

### 5b. Why the version does not change the answer — and the three things it does change

**The default is 5000 ms total and 1000 ms connect at `v1.5.0`, `v1.6.1`, `v1.6.3`, `v1.7.0`,
`v1.7.2` and `master`**, read individually (finding 1a). No upgrade script touches it; there is no
timeout argument at any version (finding 1d). So the headline number is version-independent.

What the version does change, none of it decisive here:

1. **`v1.5.0` sets the connect bound as `CURLOPT_CONNECTTIMEOUT` (seconds, `1`)** rather than
   `CURLOPT_CONNECTTIMEOUT_MS` (`1000`) — the same one second, and `v1.5.0` does not list
   `CURLOPT_CONNECTTIMEOUT_MS` in `settable_curlopts` at all, so it cannot be set there.
2. **`v1.7.x` rebuilt the GUC layer**: `DefineCustomStringVariable` per curl option, `bootValue`
   `NULL`, `opt->superuser_only ? PGC_SUSET : PGC_USERSET`, with `http.timeout_msec` retained only
   for compatibility (finding 3c). A session that `set`s it would behave the same; a session reading
   `show` would see a string rather than `0`.
3. **`v1.7.x` registers a PG17 wait event**
   (`wait_event_transfer = WaitEventExtensionNew("HttpTransfer")`), so an in-flight HTTP call would
   be visible in `pg_stat_activity.wait_event`. **1.6.1 has no such registration**, so on this
   project an `http_post` in flight is an ordinary `active` backend with nothing naming the cause.

### 5c. **Which version is live here is UNVERIFIED, and cannot be checked from this machine**

Only `select extversion from pg_extension where extname = 'http';` says, and this project cannot run
SQL. An existing project also keeps whatever version was installed until a Postgres upgrade, so the
manifest is an upper bound on freshness, not a reading of this database. **[SB-HTTP]** states **no
version at all** — unlike Supabase's pg_net page, it does not even discuss reconfiguring. Stated
plainly, exactly as `pg-net-http-post.md` does for pg_net: this does not change the answer, because
every version Supabase builds carries the same 5000.

---

## 6. Finding — the other bounds, and the one that **also** binds

### 6a. `statement_timeout`: `service_role` has none of its own and **inherits `authenticator`'s 8 s**

**[SB-TIMEOUTS]**, under "Role level", verbatim — the only first-party statement of these numbers:

> The default role timeouts are:
>
> - `anon`: 3s
> - `authenticated`: 8s
> - `service_role`: none (defaults to the `authenticator` role's 8s timeout if unset)
> - `postgres`: none (capped by default global timeout to be 2min)

The mechanism, from **[PGRST]**, `transactions.html` under "Impersonated Role Settings":

> PostgreSQL applies the connection role (authenticator) settings. Additionally, PostgREST applies
> the impersonated roles settings as transaction-scoped settings. This allows finer-grained control
> over actions made by a role.

**So the whole `mal_refresh_token_if_needed` statement — the `select … for update`, the `http_post`
and the `update` together — is bounded at 8 seconds**, on Supabase's documented defaults, with the
http call inside it bounded at 5. That is an independent second bound on the preamble term, and it is
documented rather than hardcoded. (Whether this project's roles still hold the defaults is a SILENCE:
**[SB-TIMEOUTS]**' own check is `select rolname, rolconfig from pg_roles …`, SQL nobody here can
run.)

**[SB-TIMEOUTS]** also documents the mechanism finding 3d recommends, in the same shape:

> ```sql
> create or replace function myfunc()
> returns void as $$
>  select pg_sleep(3); -- simulating some long-running process
> $$
> language sql
> set statement_timeout TO '4s'; -- set custom timeout
> ```
>
> This is mostly for recurring functions that need a special exemption for runtimes.

### 6b. **And `statement_timeout` is not inert against a blocking curl call — because Postgres sends itself a real SIGINT**

This is the finding most likely to be got wrong, because the evidence looks the other way at first.

**pgsql-http's cancellation support hooks `SIGINT` and nothing else.** `_PG_init`, `:345`:

```c
	pgsql_interrupt_handler = pqsignal(SIGINT, http_interrupt_handler);
```

and the two pieces it connects, `:231-256`:

```c
static int
http_progress_callback(void *clientp, curl_off_t dltotal, curl_off_t dlnow, curl_off_t ultotal, curl_off_t ulnow)
{
	…
	return http_interrupt_requested;
}
```

```c
static void
http_interrupt_handler(int sig)
{
	/* Handle the signal here */
	elog(DEBUG2, "http_interrupt_handler: sig=%d", sig);
	http_interrupt_requested = sig;
	pgsql_interrupt_handler(sig);
	return;
}
```

with the callback wired in `http_request` at `:1150-1152` (`CURLOPT_XFERINFOFUNCTION` +
`CURLOPT_NOPROGRESS, 0`), and the extension's own comment on the design, `:222-229`: "To support
request interruption, we have libcurl run the progress meter callback frequently, and here we watch
to see if PgSQL has flipped our global 'http_interrupt_requested' flag. If it has been flipped, the
non-zero return value will cue libcurl to abort the transfer, leading to a CURLE_ABORTED_BY_CALLBACK
return on the curl_easy_perform()".

**Nothing in that chain checks `QueryCancelPending` or calls `CHECK_FOR_INTERRUPTS()`.** The obvious
inference — that `statement_timeout`, which is a timer and not a signal from a client, therefore
cannot interrupt a blocking `curl_easy_perform` — **is wrong**, and the reason is in Postgres' own
source rather than in any documentation page. **[PG-SRC]**, `postinit.c` at `REL_17_STABLE`,
`:1377-1394`, the handler registered for `STATEMENT_TIMEOUT` at `:773`:

```c
StatementTimeoutHandler(void)
{
	int			sig = SIGINT;

	/*
	 * During authentication the timeout is used to deal with
	 * authentication_timeout - we want to quit in response to such timeouts.
	 */
	if (ClientAuthInProgress)
		sig = SIGTERM;

#ifdef HAVE_SETSID
	/* try to signal whole process group */
	kill(-MyProcPid, sig);
#endif
	kill(MyProcPid, sig);
}
```

**It `kill`s its own backend with `SIGINT`.** So the chain closes: `statement_timeout` fires →
`SIGINT` → `http_interrupt_handler` sets the flag (and forwards to Postgres' own
`StatementCancelHandler`, which `pqsignal` returned when the extension installed its own) → the next
progress callback returns non-zero → `CURLE_ABORTED_BY_CALLBACK` → the branch at `:1304-1312`, which
ends `elog(ERROR, "HTTP request cancelled")`.

**Byte-identical at `REL_15_STABLE`** (`postinit.c`:1291-1308), so this holds on both majors Supabase
builds this extension for.

Three caveats, each from the source above: the whole mechanism is behind `#if LIBCURL_VERSION_NUM >=
0x072700`, so it requires libcurl ≥ 7.39.0 (unknown here — see SILENCES); the callback must actually
be called, which libcurl does during the transfer, with the connect phase separately bounded at one
second; and **8 s > 5 s, so on defaults curl fires first and `statement_timeout` is the backstop
rather than the bound.** It would become the bound only if a role or function timeout were set below
five seconds.

### 6c. PostgREST imposes **no** request-duration timeout of its own

**[PGRST]**, `configuration.html`: the only options on the page whose names contain "timeout" are
`db-pool-timeout` ("Time in seconds to close idle pool connections"), `db-pool-acquisition-timeout`
and `db-pool-max-lifetime` (Default **1800**, "Specifies the maximum time in seconds of an existing
connection in the pool"). **All three are about connections, none about how long a request may run.**
So nothing in PostgREST caps an `rpc()`; `statement_timeout` is the whole of the server-side answer,
which is consistent with **[SB-TIMEOUTS]** treating it as such.

### 6d. Supabase's own 60-second note, read carefully

**[SB-TIMEOUTS]**, its opening note, verbatim:

> Note: Dashboard and Client queries have a max-configurable timeout of 60 seconds. For longer
> transactions, use the shared pooler or direct connections.

**This is a ceiling on what may be configured, not a documented default bound**, and it is about the
Dashboard and the client libraries rather than about an Edge Function's `supabaseAdmin.rpc`. It is
recorded here only because it is the number a reader skimming that page would take away, and it is
not the one that applies.

### 6e. The Edge Function's own ceiling

**[SB-EDGE]** (cited, not re-derived): a **150-second request idle timeout**, identical on free and
paid plans, a deadline on *sending a response*, with nothing resetting it, and a breach returning a
**504 with an empty body**. That bounds the whole invocation that contains this call; it is the
deadline both budgets are derived against, and it is not a bound on this term.

---

## 7. Finding — on calling `http_post` inside a transaction holding a row lock, **every source is silent**, and the silence is measurable

**[HTTP-README]** at `v1.6.1` is 14,848 bytes and has a whole section on why this extension is
dangerous. Here it is, "Why This is a Bad Idea", complete and verbatim:

> - "What happens if the web page takes a long time to return?" Your SQL call will just wait there
>   until it does. Make sure your web service fails fast. Or (dangerous in a different way) run your
>   query within [pg_background](https://github.com/vibhorkum/pg_background).
> - "What if the web page returns junk?" Your SQL call will have to test for junk before doing
>   anything with the payload.
> - "What if the web page never returns?" Set a short timeout, or send a cancel to the request, or
>   just wait forever.
> - "What if a user queries a page they shouldn't?" Restrict function access, or just don't install a
>   footgun like this extension where users can access it.

plus one more warning elsewhere, `:295`:

> Using this extension as a background automated process without supervision (e.g as a trigger) may
> have unintended consequences for other servers.

**What it does *not* say, measured rather than asserted:** across the whole README at `v1.6.1`, the
word **"transaction" occurs 0 times**, **"lock" 0 times**, **"concurrent" 0 times**, and **"block" 0
times**. The only occurrences of "trigger" are the Motivation line ("Wouldn't it be nice to be able
to write a trigger that called a web service?") and the warning just quoted. **[SB-HTTP]** adds
nothing: "lock" and "transaction" occur 0 times there too (finding 1c).

**So no vendor warns about holding a row lock across an HTTP call, and none says it is fine.** What
*is* established, from Postgres rather than from the extension: `for update` holds until transaction
end (finding 4c's quote), so the up-to-five seconds is five seconds of a held lock. Two observations,
offered as consequences of cited mechanisms and not as vendor statements:

- The lock is on **one row keyed by `user_id`**, so the only possible contenders are that same user's
  own concurrent MAL-proxying calls, and serialising those is the lock's stated purpose
  (`20260807000002_mal_accounts.sql`'s own comment calls it "the server-side refresh lock").
- **[PG-DOCS]**, `explicit-locking.html`: "So long as no deadlock situation is detected, a
  transaction seeking either a table-level or row-level lock will wait indefinitely for conflicting
  locks to be released." So a *second* concurrent refresh for the same user waits on the first —
  bounded in practice by that transaction's own 8-second `statement_timeout` (finding 6a) rather than
  by anything pgsql-http does.

**And the README's own escape hatch is unavailable here**: `pg_background` does not appear in
**[SB-VERSIONS]**' 30-extension manifest at all (`pg_cron` and `pg_net` do). Whether it could be
installed another way was not investigated.

---

## What this decides for this repo

**The candidate's premise was right and the worry behind it was wrong.** "No `http_set_curlopt`
appears anywhere in `supabase/migrations/`, so whatever that extension's default timeout is, it is
the default" is exactly correct. But the default is **five seconds**, not absent — and a second,
independent bound of **eight seconds** sits over the whole statement from Supabase's `service_role`
role default, which finding 6b shows is not merely decorative against a blocking curl call. **So both
`_shared/importBudget.ts`'s `PREAMBLE_BUDGET_MS = 30_000` and `MalPushRepository.ts`'s
`PUSH_CHUNK_SIZE` comment are budgeting ~30 s for a term that cannot exceed ~8 s, and the http call
inside it cannot exceed 5 s.** The budgets are conservative, not unsound, and nothing in them is
currently permitting a request that cannot answer in time on account of this term.

**Two further facts shrink the term below even that.** The `http_post` is reached only on the refresh
branch — the function returns the cached token without any network call when
`v_expires_at > now() + interval '5 minutes'` — so on most invocations the term is **0 ms**. And a
DNS or TLS failure costs one second, not five (finding 2b).

**What a migration would therefore buy is not safety but ownership of the number.** Two things it
would make independent: Supabase's role defaults, documented but unreadable from here, and the
image's choice of extension version. The cheapest form that buys both, and the one the sources
support:

```sql
alter function public.mal_refresh_token_if_needed(uuid, text)
  set http.timeout_msec = '...';
```

One line, **function-scoped** (applied on entry, restored on exit — finding 3d (ii)), **no
superuser** (`PGC_USERSET` — finding 3c), accepted by Postgres even as a placeholder (finding 3d
(i)), needing no PostgREST hoisting (finding 3d (iii)), and touching nothing else on the database.

**Three things not to do, each for a reason this reading establishes:**

- **Do not call `extensions.http_set_curlopt(...)` inside the function body.** It is session-scoped
  and non-transactional (finding 3b), so on a pooled PostgREST connection it would change the timeout
  for every later statement that connection serves. The README's own recommendation to prefer
  `http_reset_curlopt()` over the GUCs points the other way, and the README is wrong for this case:
  a function-scoped `SET` is strictly tighter than session state plus a reset anyone might forget.
- **Do not set `http.timeout_msec` at the role or database level** to solve this. It would apply to
  every future `http_*` caller, and the repo has exactly one.
- **Do not assume a *lower* bound is the improvement.** Five seconds on MAL's OAuth token endpoint is
  already tight, and **no latency for that endpoint has ever been measured here**. If a migration is
  written, the open question it must answer first is whether five seconds is too *short*, not whether
  it is too long — and that is a measurement, not a vendor fact.

---

## SILENCES — what no primary source answers

Stated so none of it is mistaken for settled:

- **Which `http` version this project runs.** `select extversion from pg_extension where extname =
  'http';` is the only answer, and **this project cannot run SQL**. Finding 5 narrows it to 1.6.1 (or
  1.5.0 on PG15) and shows the number is the same either way. **[SB-HTTP]** states no version.
- **Whether this project's roles still carry the documented default `statement_timeout`s.**
  **[SB-TIMEOUTS]**' own check — `select rolname, rolconfig from pg_roles where rolname in (…)` — is
  SQL, same wall. Finding 6a is Supabase's *documented default*, not a reading of this database.
- **Whether `http.timeout_msec`, `http.keepalive` or any curlopt has already been set** at the
  database, role or session level on this project. `select name, setting from pg_settings where name
  like 'http%'` would say; it was not and cannot be run. Defaults are assumed throughout.
- **Whether `service_role` holds `execute` on `extensions.http_set_curlopt` and `usage` on the
  `extensions` schema.** The extension ships no `REVOKE` and no `SECURITY DEFINER`
  (**[HTTP-SQL]**), so Postgres' default `PUBLIC` execute applies *as shipped* — but Supabase's own
  grants on that schema are not readable from here. This matters only to a mechanism the verdict
  advises against.
- **The installed libcurl version.** It decides two things: whether the interrupt/progress mechanism
  of finding 6b exists at all (`#if LIBCURL_VERSION_NUM >= 0x072700`, i.e. ≥ 7.39.0 — released 2014,
  so overwhelmingly likely but not verified), and whether the message text quoted from
  **[CURL-SRC]**'s `master` matches what this build would write. No first-party source states what
  Supabase links.
- **Which SQLSTATE the `statement_timeout` path actually surfaces.** Finding 6b's chain ends in
  `elog(ERROR, "HTTP request cancelled")`, which by **[PG-SRC]**'s rule is `XX000` — but
  `http_interrupt_handler` has by then also forwarded the signal to Postgres' own
  `StatementCancelHandler`, leaving a query-cancel pending, and whether `57014 query_canceled`
  surfaces instead or afterwards **is stated by no source**. Nothing was executed.
- **Whether a timeout can strand an account**, i.e. a timeout that fires *after* MAL has already
  rotated the refresh token. Finding 4c establishes that the UPDATE does not commit; **no source
  addresses the race**, and no measurement of its likelihood exists.
- **Whether anything about holding a `for update` row lock across an HTTP call is safe.** Finding 7
  measures the silence exactly: 0 occurrences of "lock", "transaction", "concurrent" or "block" in
  the extension's README, and 0 of "lock" or "transaction" on Supabase's page. **The sources neither
  warn nor reassure.**
- **MAL's own token-endpoint latency.** Nothing was called. This is the one measurement that would
  decide whether 5000 ms is the right number rather than merely a known one, and it is the verdict's
  open question.
- **When, or whether, `http.timeout_msec` will actually be removed.** **[HTTP-README]** says the
  GUCs "will be deprecated and removed over time" with **no version and no date**, and `master`
  still defines the name explicitly for compatibility.
- **Whether `pg_background`** — the README's own suggested escape from a blocking call — **is
  obtainable on Supabase.** It is absent from **[SB-VERSIONS]**' manifest; nothing further was
  checked.
- **Whether `alter function … set http.timeout_msec` behaves as finding 3d concludes.** Both halves
  are cited (**[PG-DOCS]** on when a `SET` clause applies, **[HTTP-C]** on when the GUC is read), but
  **no single source states the joined conclusion** and it was not executed. It is the one inference
  in this reading, and it is marked as such in place.
- **No `Last-Modified` for the Supabase or PostgreSQL pages.** Supabase serves none (its own
  `Updated` line and JSON-LD `dateModified` are given above instead); postgresql.org serves none on
  any of the five pages read. **The curl pages, contrary to what `pg-net-http-post.md` implies, do
  serve one**, and the five values are listed above.
