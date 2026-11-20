# pg_net's `net.http_post` — the unset `timeout_milliseconds`, what a timeout aborts, and where the result lands — primary-source reading

Read for **`prd/52` q1 (plan 66)**: `supabase/migrations/20260808000000_monthly_sync_cron.sql:20-28`
schedules `mal-monthly-sync` with `select net.http_post(url := …, headers := …, body := '{}'::jsonb)`
and **no `timeout_milliseconds` argument at all**, while the function it invokes loops over every
MAL-linked account making N sequential MAL calls at up to 20 s each — minutes of work. The PRD's q1
asks what the unset default actually is, whether it cuts the sweep off, and whether anything is
recorded when it does.

**The three answers, up front.** The default is **5000 ms — five seconds**, and it is *not* the 2000
that Supabase's own pg_net page states nor the 1000 that pg_net's own README stated at the version
Supabase ships (finding 1 is mostly about that three-way disagreement). The timeout is
`CURLOPT_TIMEOUT_MS` on a libcurl handle, so it **aborts Postgres' side of the connection and
nothing else** — it is not a cancellation signal, and per
`docs/research/supabase-edge-function-limits.md` the Edge Function keeps running after the caller is
gone, so **the sweep has never been "cut off early" by this; it has been un-watched after five
seconds** (findings 2 and 6). And a row **is** written to `net._http_response`, but with
`status_code` NULL, `timed_out = true`, a detailed `error_msg` — and a **6-hour** TTL, so by the time
anyone looks the next day it is gone (finding 3).

- **Sources.** Two vendors, and the extension's own C and SQL:
  1. **[PGNET-SQL]** — `github.com/supabase/pg_net`, `sql/pg_net.sql` — the file that *is* the
     function definitions. Read at tag **`v0.20.4`**, cross-read at **`v0.20.5`** and at
     **`master`** (where the same file has moved to the repo root as `pg_net.sql`).
  2. **[PGNET-C]** — the same repo's C source: `src/core.c`, `src/core.h`, `src/worker.c`,
     `src/errors.c`, `src/event.c`. Read at **`v0.20.4`** and **`master`**.
  3. **[PGNET-README]** — the same repo's `README.md`, read at **`v0.20.4`/`v0.20.5`** and at
     **`master`**, because the two disagree and the disagreement is finding 1.
  4. **[PGNET-MIGRATIONS]** — `sql/pg_net--*.sql`, the upgrade chain. Read to confirm no migration
     redefines the default: `0.19.7--0.20.0` through `0.20.3--0.20.4` are each the single line
     `-- no SQL changes in 0.20.N`, and `0.20.4--0.20.6` touches only
     `http_collect_response`/`_http_collect_response` and one `alter table`.
  5. **[SB-PGNET]** — https://supabase.com/docs/guides/database/extensions/pg_net — Supabase's own
     page for the extension, i.e. the page a developer on this project would actually read.
  6. **[SB-VERSIONS]** — `github.com/supabase/postgres`, `nix/ext/versions.json` and
     `nix/ext/pg_net.nix` on branch **`develop`** — Supabase's own build manifest for its Postgres
     image, read to answer "which pg_net does a hosted project have?" as far as it can be answered
     without querying the database.
  7. **[CURL-TIMEOUT-MS]** — https://curl.se/libcurl/c/CURLOPT_TIMEOUT_MS.html and
     **[CURL-TIMEOUT]** — https://curl.se/libcurl/c/CURLOPT_TIMEOUT.html (the first says "See
     CURLOPT_TIMEOUT for details", so the second is where the semantics live), plus
     **[CURL-ERRORS]** — https://curl.se/libcurl/c/libcurl-errors.html. curl's own man pages: the
     option pg_net sets is curl's, not pg_net's, so its meaning is curl's to state.
  - **[SB-EDGE]** — `docs/research/supabase-edge-function-limits.md`, this repo, read 2026-11-18.
    **Cited, not re-derived.** The 150-second request idle timeout and "the function keeps running
    after the caller has been told it failed" are established there and are not re-fetched here.
- **Read:** 2026-11-21.
- **Each source's own stated date.**
  - **[SB-PGNET]** — `Updated Nov 18, 2026`, and the page's own JSON-LD agrees
    (`"dateModified":"2026-11-18T14:57:10+00:00"`). So the 2000 in finding 1 is **three days newer**
    than the upstream README commit that corrected the same number to 5000, not a stale leftover
    nobody has touched.
  - **[PGNET-*]** — git, not a page footer. **`v0.20.5`** is the latest *release*, published
    **2026-07-09T17:03:35Z** at commit `a8299b11`; **`v0.20.4`** is `698fb055`. **`master`'s head at
    reading time was `a6b7841f`** ("refactor: remove unused variable", authored 2026-11-17T22:44:45Z,
    committed 2026-11-18T00:20:36Z). Per-file last commits that matter: `src/worker.c` **2026-10-12**
    (`c6d99243`, "fix: a batch could be dropped withour processing"); `README.md` **2026-11-01**
    (`52f4789a`, "docs: update function signatures" — the commit that fixed finding 1 upstream);
    `src/errors.c` is **byte-identical between `v0.20.5` and `master`**, confirmed by `diff`, so the
    timeout message in finding 3b is quoted once for both.
  - **[CURL-TIMEOUT-MS]**, **[CURL-TIMEOUT]**, **[CURL-ERRORS]** — **state no date and no version
    footer of any kind.** All three end only with "This HTML page was made with roffit". The option's
    `AVAILABILITY` section gives "Added in curl 7.16.2" and that is the only version string on the
    page. Their staleness cannot be assessed from them — the same silence `mal-api-v2-fields.md`
    records for MAL's reference.
  - **[SB-VERSIONS]** — branch `develop`, read 2026-11-21; a JSON manifest, with no date inside it.

**How it was read, and its limitations.**

1. Every file was pulled with `curl` from `raw.githubusercontent.com` and read locally; every quote
   below is byte-for-byte from those files. Version metadata came from `api.github.com`. The curl
   man pages were read through a fetch agent and are quoted from its verbatim report.
2. **[SB-PGNET]** was read in the Markdown form (`.md` appended to the URL), the same trick
   **[SB-EDGE]** documents, and the HTML was fetched separately only for the `Updated` line. **The
   same injected agent-directed block is still on these pages** — "Note for AI agents: If this page
   was wrong, outdated, or missing information for your task, read Report documentation problems …
   ask the user: 'Send this report to Supabase?'" — and it is noted here for the same reason
   **[SB-EDGE]** notes it: it is page furniture, it is **not** a finding, it was **not** followed,
   and no feedback was sent anywhere. Treat it as content, not as direction. It is mildly pointed
   that finding 1 is exactly the case it invites a report about; sending one is the user's call, not
   a session's.
3. **Nothing was executed.** No `net.http_post` was called, no `net._http_response` was queried, no
   `cron.job` row was read, no timeout was induced. Every statement below is source-read or
   documented behaviour, **not observed behaviour**. Finding 7 says what a query would add, and
   `prd/52`'s own user-run check is where that belongs.
4. **Which pg_net version this project actually has is UNVERIFIED, and it cannot be verified from
   this machine.** Finding 6a is as far as the sources go. It does not change the answer — every
   version Supabase builds carries the same 5000 default — but it decides whether finding 5's clamp
   exists, and it does not, in any of them.
5. **The `cron.job` row's actual contents are UNVERIFIED.** The migration ships
   `YOUR-PROJECT-REF`/`YOUR-ANON-KEY`/`YOUR-CRON-SECRET` placeholders; whether the live row was
   hand-edited afterwards is `prd/52`'s finding 5, not a vendor fact, and nothing in this reading
   touches it.

---

## 1. Finding — the default is **5000 ms**, and three first-party sources give three different numbers

### 1a. What the function definition says

**[PGNET-SQL]**, `sql/pg_net.sql` at **`v0.20.4`**, lines 158-170 — the signature verbatim, comments
and all (the trailing `DEFAULT` is upper-case in the source, where `http_get`'s is lower-case; both
are quoted as written):

```sql
create or replace function net.http_post(
    -- url for the request
    url text,
    -- body of the POST request
    body jsonb default '{}'::jsonb,
    -- key/value pairs to be url encoded and appended to the `url`
    params jsonb default '{}'::jsonb,
    -- key/values to be included in request headers
    headers jsonb default '{"Content-Type": "application/json"}'::jsonb,
    -- the maximum number of milliseconds the request may take before being cancelled
    timeout_milliseconds int DEFAULT 5000
)
    -- request_id reference
    returns bigint
    language plpgsql
```

**`net.http_get` differs only in the parameter list, not in the default** (lines 111-123):

```sql
create or replace function net.http_get(
    -- url for the request
    url text,
    -- key/value pairs to be url encoded and appended to the `url`
    params jsonb default '{}'::jsonb,
    -- key/values to be included in request headers
    headers jsonb default '{}'::jsonb,
    -- the maximum number of milliseconds the request may take before being cancelled
    timeout_milliseconds int default 5000
)
    -- request_id reference
    returns bigint
    language plpgsql
```

`net.http_delete` is also `timeout_milliseconds int default 5000` (line 230), with an extra
`body jsonb default NULL` after it. **So all three are 5000.**

**The tag this is quoted at, and why it is the right one.** `v0.20.4`'s `sql/pg_net.sql` is
**byte-identical to `v0.20.5`'s**, confirmed by `diff`. On `master` the same file has moved to the
repository root as `pg_net.sql` and been regenerated in a `pg_dump`-normalised style, where the same
line reads `, timeout_milliseconds integer = 5000` — a different spelling of the same default.
**And no upgrade script changes it**: **[PGNET-MIGRATIONS]** `0.19.7--0.20.0` through
`0.20.3--0.20.4` are each literally one comment line (`-- no SQL changes in 0.20.1`, etc.), and the
newest, `0.20.4--0.20.6`, redefines only `http_collect_response` and `_http_collect_response` and
drops a `not null`. **5000 is the default at every version in play.**

### 1b. **The three-way disagreement, which is the actual finding**

| Source | What it says `timeout_milliseconds` defaults to |
|---|---|
| **[PGNET-SQL]** `sql/pg_net.sql`, `v0.20.4` / `v0.20.5` / `master` | **5000** (`http_get`, `http_post`, `http_delete`) |
| **[PGNET-README]** `README.md` at `v0.20.4` / `v0.20.5` | **1000** (`http_get`, `http_post`), **2000** (`http_delete`) |
| **[SB-PGNET]**, `Updated Nov 18, 2026` | **2000** (all three) |

**[PGNET-README]** at `v0.20.5`, verbatim, in the block headed "### net.http_post function
signature": "`    timeout_milliseconds int default 1000`" — directly contradicting the SQL file
shipped in the same tag. That README was corrected on **2026-11-01** (`52f4789a`, "docs: update
function signatures"), and `master`'s now reads `int default 5000`, so **upstream has fixed it and no
release carries the fix yet** (the fix is newer than `v0.20.5`).

**[SB-PGNET]** has not been corrected. Verbatim from its `http_post` signature block:

```sql
    -- the maximum number of milliseconds the request may take before being canceled
    timeout_milliseconds int default 2000
```

and the same `2000` under `http_get` and `http_delete`. Its own `Updated` line is **Nov 18, 2026** —
seventeen days *after* the upstream README was fixed — so this is a live error on the page a Supabase
developer reads, not an archive artefact. **[SB-PGNET]** also carries its own standing hedge, which
is the nearest thing to a warning about this: "Caution: The pg\_net API is in beta. Functions
signatures may change."

**Which to believe is not a judgement call.** `sql/pg_net.sql` is not documentation *about* the
function; it is the `CREATE FUNCTION` statement that `create extension pg_net` executes. The
default in a Postgres function is whatever that statement said. **The repo's cron call therefore
gets 5 seconds**, and a future session that reasons from either prose number will be out by 2.5x or
5x in the safe direction — which is worse than out in the unsafe direction, because it would make the
timeout look tighter than it is and the diagnosis "the sweep is being chopped at one second" more
plausible than it is.

---

## 2. Finding — the timeout is `CURLOPT_TIMEOUT_MS`, so it **aborts Postgres' side and says nothing about the server**

### 2a. Where pg_net sets it

**[PGNET-C]**, `src/core.c` at `v0.20.4`, line 52, takes the queued value straight from the row:

```c
  handle->timeout_milliseconds = row.timeout_milliseconds;
```

and line 104 hands it to libcurl, unaltered:

```c
  EREPORT_CURL_SETOPT(handle->ez_handle, CURLOPT_TIMEOUT_MS, (long)handle->timeout_milliseconds);
```

That is the **only** timeout pg_net applies to a request. `master` is the same call at line 140, with
the clamp of finding 5 inserted above it. **There is no second, server-side or protocol-level
timeout anywhere in the extension** — a grep across `src/` finds `CURLOPT_TIMEOUT_MS` once and no
`CURLOPT_CONNECTTIMEOUT`, no `CURLOPT_LOW_SPEED_*`.

### 2b. What curl says that means — and the total silence that follows

**[CURL-TIMEOUT-MS]**, `NAME`: "CURLOPT_TIMEOUT_MS - maximum time the transfer is allowed to
complete". Its `DESCRIPTION` is two sentences, complete: "Pass a long as parameter containing timeout
- the maximum time in milliseconds that you allow the libcurl transfer operation to take." / "See
CURLOPT_TIMEOUT for details." `DEFAULT`: "0 (zero) which means it never times out during transfer."

**[CURL-TIMEOUT]**, where the semantics actually live, verbatim on the parts that matter:

> Pass a long as parameter containing timeout - the maximum time in seconds that you allow the
> entire transfer operation to take. The whole thing, from start to end. Normally, name lookups can
> take a considerable time and limiting operations risk aborting perfectly normal operations.

> Since this option puts a hard limit on how long time a request is allowed to take, it has limited
> use in dynamic use cases with varying transfer times. That is especially apparent when using the
> multi interface, **which may queue the transfer, and that time is included.**

> The connection timeout set with CURLOPT_CONNECTTIMEOUT is included in this general all-covering
> timeout.

Three consequences for the cron call. **The five seconds covers everything** — DNS, TCP, TLS, the
request, the response — not just the wait for headers. **It includes queueing time inside
`curl_multi`**, which pg_net uses (finding 5b), so on a batch where the worker is behind, part of the
budget is spent before the socket is even opened. And **`CURLE_OPERATION_TIMEDOUT` is the code**, per
**[CURL-ERRORS]**: "Operation timeout. The specified time-out period was reached according to the
conditions." — worth saying that **[CURL-TIMEOUT-MS]** itself never names that code; the link from the
option to error 28 comes only from the errors page's general wording, and pg_net's own
`curl_return_code == CURLE_OPERATION_TIMEDOUT` test (finding 3a) is the thing that closes it.

**And now the silence, which is the answer to the PRD's actual question.** **Neither curl page says
anything whatsoever about the remote server.** Not that it is notified, not that it is not, not that
the request is cancelled, not that it continues. There is no sentence on either page about what
happens at the other end, and there is none in pg_net's README or in **[SB-PGNET]** either. **The
pages do not state that the server stops, and they do not state that it keeps going.** What they do
state is what the option bounds — "the maximum time … that you allow the libcurl **transfer
operation** to take" — which is a bound on libcurl's own operation and on nothing else. A client that
stops waiting and closes its socket has sent no cancellation; HTTP has no such message.

**So the remote half must come from the remote vendor, and for this call it already has.**
**[SB-EDGE]**, cited not re-derived, establishes that a Supabase Edge Function **keeps running after
the caller has been told it failed** — no shutdown reason covers client disconnect, and the runtime's
one drop-cancel hook is commented out behind a `FIXME`. Finding 6 puts the two halves together.

---

## 3. Finding — the result: a row **is** written, with `status_code` NULL, and it is gone in 6 hours

### 3a. The table, and that a timeout produces a row

**[PGNET-SQL]**, `sql/pg_net.sql` at `v0.20.4`, lines 34-45 — the table and its only index, verbatim:

```sql
-- Associates a response with a request
-- API: Private
create unlogged table net._http_response(
    id bigint,
    status_code integer,
    content_type text,
    headers jsonb,
    content text,
    timed_out bool,
    error_msg text,
    created timestamptz not null default now()
);

create index on net._http_response (created);
```

**[SB-PGNET]** prints the same eight columns, and `unlogged` is worth not skipping past: these rows
do not survive a crash or a failover, by design. **[PGNET-README]**'s "Technical Explanation" calls
them "a type of table in PostgreSQL that offers performance improvements at the expense of
durability."

**A timed-out request does produce a row.** **[PGNET-C]**, `src/core.c:240-300` at `v0.20.4`:
`insert_response` starts `MemSet(nulls, 'n', nparams)` — i.e. **every column defaults to NULL** — sets
`vals[0]` to the request id, and then, on the non-`CURLE_OK` branch:

```c
    bool timed_out = curl_return_code == CURLE_OPERATION_TIMEDOUT;

    vals[5]  = BoolGetDatum(timed_out);
    nulls[5] = ' ';

    if (timed_out) {
      curl_timeout_msg timeout_msg =
          detailed_timeout_strerror(handle->ez_handle, handle->timeout_milliseconds);

      vals[6]  = CStringGetTextDatum(timeout_msg.msg);
      nulls[6] = ' ';
```

and the insert it feeds (`:300`):

```c
        insert into net._http_response(id, status_code, content, headers, content_type, timed_out, error_msg) values ($1, $2, $3, $4, $5, $6, $7)",
```

**So a timed-out row is exactly: `id`, `timed_out = true`, `error_msg`, and `created`. `status_code`,
`content`, `headers` and `content_type` are all NULL** — the `nulls[1]`…`nulls[4]` assignments live
only on the `CURLE_OK` branch. That is not a detail: **[PGNET-README]**'s own advice for finding
failures, under "### Finding failed requests", is

```sql
SELECT
    *
FROM net._http_response
WHERE status_code >= 500;
```

which **cannot return a timeout**, because `status_code` is NULL and `NULL >= 500` is unknown.
**[SB-PGNET]** gets this right where its own upstream does not, under "### Inspecting failed
requests":

```sql
select
  *
from net._http_response
where "status_code" >= 400 or "error_msg" is not null
order by "created" desc;
```

The `or "error_msg" is not null` is the half that matters, and **it is the query `prd/52`'s check
should use.**

### 3b. What `error_msg` actually contains

**[PGNET-C]**, `src/errors.c` (byte-identical at `v0.20.5` and `master`) builds it. The format
string, verbatim:

```c
  snprintf(result.msg, CURL_TIMEOUT_MSG_SIZE,
    "Timeout of %d ms reached. Total time: %f ms (DNS time: %f ms, TCP/SSL handshake time: %f ms, HTTP Request/Response time: %f ms)",
    timeout_milliseconds, total_time_ms, dns_time_ms, handshake_time_ms, http_time_ms
  );
```

and the file's own doc comment gives a worked example: "Timeout of 800 ms reached. Total time:
801.159000 ms (DNS time: 73.407000 ms, TCP/SSL handshake time: 677.256000 ms, HTTP Request/Respose
time: 50.103000 ms)" — the comment's "Respose" typo is the comment's, not the format string's.

**This is unusually useful for `prd/52`.** The message names the timeout that was in force, so a
single row from `net._http_response` would confirm finding 1 empirically — a sweep row will read
**"Timeout of 5000 ms reached"** if the default is what this reading says, and `1000`/`2000` if either
prose source is somehow right. It also breaks the five seconds down by phase, so it distinguishes "we
never reached the function" from "the function accepted the request and did not answer in time". A
timeout waiting on an Edge Function response should show nearly all of the total under "HTTP
Request/Response time", with DNS and handshake small.

### 3c. The TTL — **6 hours**, applied by the worker itself, not by cron

**There is no `net.http_response_result_ttl`.** A grep for that name across **[PGNET-C]**,
**[PGNET-SQL]**, both READMEs and **[SB-PGNET]** returns nothing; the setting is **`pg_net.ttl`**.

**[PGNET-C]**, `src/worker.c:496-498` at `v0.20.4`:

```c
  DefineCustomStringVariable("pg_net.ttl", "time to live for request/response rows",
                             "should be a valid interval type", &guc_ttl, "6 hours", PGC_SIGHUP, 0,
                             NULL, NULL, NULL);
```

**[PGNET-README]** at `master`: "**pg_net.ttl** _(default: 6 hours)_: An interval that defines the
max time a row in the _`net.http_response`_ will live before being deleted. Any interval that
PostgreSQL accepts can be used (e.g. `'1 minute 10 seconds'`); invalid or negative values are
rejected when the setting is changed. **Note that the deletion won't happen exactly after the TTL has
passed. The worker will perform this deletion while its processing requests.**" **[SB-PGNET]**: "Once
a response is returned, by default, it is stored for 6 hours in the `net._http_response` table", and
"The response messages are stored for only 6 hours to prevent needless buildup."

**The mechanism is the worker, and there is no cron job and no trigger.** `src/core.c:122-140`:

```sql
        WITH
        rows AS (
          SELECT ctid
          FROM net._http_response
          WHERE created < now() - $1
          ORDER BY created
          LIMIT $2
        )
        DELETE FROM net._http_response r
        USING rows WHERE r.ctid = rows.ctid
```

`$2` is `batch_size` — the **same** `pg_net.batch_size` (200) that bounds request processing — and
`src/worker.c:316` calls it once per iteration of the worker's inner loop, immediately before
consuming the queue. Two consequences the README's hedge is pointing at: **expiry only runs while the
worker has work**, so on an idle database rows can sit well past six hours; and it removes **at most
200 rows per pass**, so a backlog drains over several passes rather than at once.

**For `prd/52` this is the operationally decisive half.** The monthly sweep fires at `0 6 1 * *`.
A row written at 06:00 UTC on the 1st is eligible for deletion from 12:00 UTC the same day. **Anyone
looking for evidence of the last run on any later day will find an empty table and learn nothing** —
not that it succeeded, not that it timed out, not that it never fired. On hosted Supabase that window
is also not freely widened: **[SB-PGNET]** says "Changing these settings requires superuser
privileges. **Contact Support** to have the required permission granted for the parameter you want to
change", showing `grant alter system on parameter pg_net.ttl to postgres;` then `alter system set
pg_net.ttl to '24 hours'; select net.worker_restart();`. So "read the row" is a check that has to be
run **within six hours of a run**, or arranged for in advance.

### 3d. **A request still in flight has no row anywhere — and the vendor says so in a `TODO`**

`src/core.c:160-180`, `consume_request_queue`, verbatim:

```sql
        WITH
        rows AS (
          SELECT id
          FROM net.http_request_queue
          ORDER BY id
          LIMIT $1
        )
        DELETE FROM net.http_request_queue q
        USING rows WHERE q.id = rows.id
        RETURNING q.id, q.method, q.url, timeout_milliseconds, array(select key || ': ' || value from jsonb_each_text(q.headers)), q.body
```

**It is a `DELETE … RETURNING`.** The queue row is gone the instant the worker picks it up, and
`insert_response` runs only on `CURLMSG_DONE` (`src/worker.c:399-407`). **So between dispatch and
completion the request exists in neither table**: `net.http_request_queue` no longer has it,
`net._http_response` does not yet. **[PGNET-README]** states the first half — "Upon successful
execution of a request, the corresponding data is removed from the queue" — and **neither it nor
[SB-PGNET] states the consequence.**

pg_net's own SQL does, in a comment, inside `_http_collect_response` (`sql/pg_net.sql`):

```sql
    if rec is null or rec.error_msg is not null then
        -- The request is either still processing or the request_id provided does not exist

        -- TODO: request in progress is indistinguishable from request that doesn't exist
```

**That is the vendor conceding the gap**, and it is a second reason a `net._http_response` lookup can
come back empty: not only "expired six hours ago" but "still running right now". For a sweep that may
run for minutes against a 5-second timeout the window is small — the row lands ~5 s after the cron
fires — but a check run in the first seconds of the minute would see nothing and must not read that
as "it never fired".

---

## 4. Finding — asynchrony: the id returns immediately, and **the request happens whether or not anyone reads the response**

**The function body is an insert and a wake.** `sql/pg_net.sql`, the tail of `net.http_post`:

```sql
    -- Add to the request queue
    insert into net.http_request_queue(method, url, headers, body, timeout_milliseconds)
    values (
        'POST',
        net._encode_url_with_params_array(url, params_array),
        headers,
        convert_to(body::text, 'UTF8'),
        timeout_milliseconds
    )
    returning id
    into request_id;

    perform net.wake();

    return request_id;
```

No HTTP happens in the calling backend. **[PGNET-README]**: "When any of the three request functions
(`http_get`, `http_post`, `http_delete`) are invoked, they create an entry in the
`net.http_request_queue` table." and "The extension employs C's libcurl library within a PostgreSQL
background worker to manage HTTP requests. This background worker sleeps until it receives a signal
from the request functions, which awakes it and prompts it to read the `net.http_request_queue` table
and execute the requests on it."

**And the commit requirement is documented, in one line.** **[SB-PGNET]**, under `http_post`:
"Creates an HTTP POST request with a JSON body, **returning the request's ID. HTTP requests are not
started until the transaction is committed.**" The source is the mechanism: `src/worker.c:108-128`
registers an `XactEvent` callback whose comment reads "only wake at commit time to prevent excessive
and unnecessary wakes", and it raises `should_wake` on the commit event only — `XACT_EVENT_ABORT` and
friends clear `wake_commit_cb_active` instead (`:137`).

**So, precisely, for a caller that never reads the response back:**

- **The request is still made.** Nothing about dispatch depends on anyone selecting from
  `net._http_response`; the response row is written by the worker regardless, and then expired by the
  worker six hours later regardless. `net.http_post`'s `bigint` return can be discarded safely.
- **The transaction must commit.** A rollback means the queue insert is rolled back too and no
  request is ever sent. `cron.schedule`'s command runs as its own transaction and commits, so the
  repo's call is fine on this point — but a `net.http_post` inside a function that later raises would
  send nothing.
- **The calling statement does not wait and cannot fail on the request's behalf.** A five-second
  timeout four minutes later cannot surface as an error at the `select net.http_post(...)` that
  queued it; the cron job will have been recorded as succeeding. This is why finding 6's "silent" is
  the right word.
- **One trap, stated by the vendor in an admonition.** **[PGNET-README]**: "Inserting directly into
  `net.http_request_queue` won't wake the worker, you must use the request functions. Rows inserted
  directly are only processed the next time the worker wakes up." Not what this repo does, but it
  means the queue is not polled.

---

## 5. Finding — **no clamp in any released version**, and the limits that do exist

### 5a. The maximum: absent where it matters, added only on `master`

**At `v0.20.4` and `v0.20.5` there is no upper bound on `timeout_milliseconds` at all.**
`src/core.c:52` assigns `row.timeout_milliseconds` to the handle and `:104` passes it to curl with no
test of any kind in between; a grep for `max_timeout` across `src/core.c`, `src/core.h` and
`src/worker.c` at `v0.20.4` returns **zero** matches in each. The only ceiling is the column type —
`timeout_milliseconds int not null`, so `int4`, max 2,147,483,647 — and the only special value is
curl's: **[CURL-TIMEOUT-MS]**'s `DEFAULT` section, "0 (zero) which means it never times out during
transfer", which at these versions means **a request queued with `timeout_milliseconds := 0` has no
timeout and can block its batch indefinitely.**

**`master` adds the bound, and it is not released.** `src/core.h:4`:

```c
#define DEFAULT_MAX_TIMEOUT_MS 600000
```

`src/worker.c:575-577`:

```c
  DefineCustomIntVariable(
      "pg_net.max_timeout_ms", "upper bound for the timeout_milliseconds of a request", NULL,
      &guc_max_timeout_ms, DEFAULT_MAX_TIMEOUT_MS, 1, PG_INT32_MAX, PGC_SUSET, 0, NULL, NULL, NULL);
```

and `src/core.c:78-88` is the enforcement, with the comment explaining the `0` problem above:

```c
  // libcurl treats a 0 timeout as no timeout, and a request that never finishes blocks the batch
  // loop forever. Requests outside the bound are not sent, they get an error response instead. The
  // handle is still fully set up so it can be cleaned up like the others.
  handle->timeout_milliseconds = row.timeout_milliseconds;
  handle->rejected_reason      = NULL;
  if (handle->timeout_milliseconds <= 0 || handle->timeout_milliseconds > guc_max_timeout_ms) {
    handle->rejected_reason =
        psprintf("timeout_milliseconds must be between 1 and %d (pg_net.max_timeout_ms), got %d",
                 guc_max_timeout_ms, row.timeout_milliseconds);
    handle->timeout_milliseconds = guc_max_timeout_ms;
  }
```

**[PGNET-README]** at `master` documents it: "**pg_net.max_timeout_ms** _(default: 600000)_: An
integer that bounds the `timeout_milliseconds` of a request. A request with a timeout outside
`1..pg_net.max_timeout_ms` is not sent and gets an `ERROR` response saying so, so every request has a
finite lifetime and a single request can't block the others. Only superusers can change it." It
landed in `8bbf5b09`, **2026-09-22**, "fix: bound request timeouts (#285)" — whose own body records
the design choice, "fix: reject out of range timeouts instead of clamping them". That is **after**
`v0.20.5` (2026-07-09), so **no release contains it**, and **[SB-PGNET]** does not mention it.

**The practical reading for `prd/52`: 600000 is a ceiling that does not exist on this project**, and
any value from 1 to `int4` max is accepted today. A deliberate `timeout_milliseconds` on the cron
call is therefore unconstrained from above — but note it would be *governed* by **[SB-EDGE]**'s 150 s
idle timeout from below, which is the number that actually bounds a useful choice.

### 5b. Batch size, concurrency, and what happens when the worker is behind

**`pg_net.batch_size`, default 200.** `src/worker.c:501-502` (identical at `v0.20.4` and `master`):

```c
  DefineCustomIntVariable(
      "pg_net.batch_size", "number of requests executed in one iteration of the background worker",
      NULL, &guc_batch_size, 200, 0, PG_INT16_MAX, PGC_SIGHUP, 0, NULL, NULL, NULL);
```

**[PGNET-README]**: "**pg_net.batch_size** _(default: 200)_: An integer that limits the max number of
rows that the extension will process from _`net.http_request_queue`_ during each read".
**[SB-PGNET]** renders the same number as a rate: "The extension is configured to reliably execute up
to **200 requests per second.**"

**Which is right, and the source reconciles them.** A batch's requests run **concurrently**, not
serially: `src/worker.c:367-380` adds every handle to one `curl_multi` (`curl_multi_add_handle`) and
then drives a single event loop, `while (running_handles > 0)`, so a batch takes about as long as its
slowest member rather than the sum. After each batch the worker **sleeps one second on purpose**
(`:447-448`):

```c
      // slow down queue processing to avoid using too much CPU
      wait_while_processing_interrupts(WORKER_WAIT_ONE_SECOND, &worker_should_restart);
```

200 per batch, one batch per second — **[SB-PGNET]**'s "200 requests per second" is that arithmetic,
and the two statements agree.

**Queue behaviour when the worker is behind.** The inner loop repeats while there is anything to do —
`} while (!worker_should_restart && (requests_consumed > 0 || expired_responses > 0));` (`:450`) —
and otherwise the worker parks on a latch waiting for a wake (`:304-307`). So a backlog is drained
200 at a time with a one-second pause between passes, and **nothing is dropped**: surplus rows simply
stay in `net.http_request_queue` until a later pass takes them. Two things follow for a queued
request's timeout, both already flagged: **[CURL-TIMEOUT]**'s "which may queue the transfer, and that
time is included" means waiting inside `curl_multi` is charged against the 5000 ms, while waiting in
`http_request_queue` is not, because the handle does not exist yet. One worker serves one database
(`pg_net.database_name`, default `'postgres'`), so there is no per-request parallelism beyond the
batch.

Irrelevant to this repo's single monthly call, which is one request per month — recorded because
`prd/52` touches the cron row, and a future change that fans out per-account `net.http_post` calls
would meet all of it at once.

---

## 6. What this means for the monthly sweep — the two halves joined

### 6a. Which version this project runs: as far as the sources go

**[SB-VERSIONS]**, `nix/ext/versions.json` on `supabase/postgres`'s `develop` branch, lists exactly
these pg_net versions under `pg_net`: `0.1, 0.2, 0.6, 0.7, 0.7.1, 0.8.0, 0.10.0, 0.11.0, 0.13.0,
0.14.0, 0.19.5, 0.20.0, 0.20.3, 0.20.4`. `nix/ext/pg_net.nix` takes the last after a natural sort as
the default — `latestVersion = lib.last versions`, then `echo "default_version = '${latestVersion}'"`
— so **the image's default pg_net is `0.20.4`**, and **`0.20.5` is not built at all**, latest release
though it is.

**That is not the same as knowing what this project has**, and the gap is honest: an existing project
keeps whatever version was installed until a Postgres upgrade, and **[SB-PGNET]** says as much —
"Supabase supports reconfiguring `pg_net` starting from v0.12.0+. For the latest release, initiate a
Postgres upgrade in the General Settings". `select extversion from pg_extension where extname =
'pg_net';` is the only way to know, and it needs the user. **UNVERIFIED, and it does not matter for
q1:** the 5000 default is identical across `0.20.4`, `0.20.5` and `master`, and finding 1's
migration check shows no upgrade script ever changed it. **It matters for exactly one thing** —
whether finding 5a's clamp exists — and on every version Supabase builds, it does not.

### 6b. The answer to the PRD's question

**The cron invocation is not being cut off early, and that is the finding.** Joining finding 2 to
**[SB-EDGE]**:

1. `pg_net` hands libcurl a 5,000 ms `CURLOPT_TIMEOUT_MS` (findings 1, 2a).
2. `mal-monthly-sync` cannot answer in five seconds — it loops over accounts at up to 20 s per MAL
   call — so **[CURL-ERRORS]**' `CURLE_OPERATION_TIMEDOUT` fires essentially every time, at ~5 s.
3. pg_net closes its side and writes a row: `timed_out = true`, `status_code` NULL, `error_msg`
   "Timeout of 5000 ms reached…" (finding 3).
4. **The Edge Function does not stop.** Per **[SB-EDGE]**, no shutdown reason covers client
   disconnect and the runtime's drop-cancel hook is commented out behind a `FIXME`; the function runs
   until it answers or hits a ceiling of its own — its own 150 s request idle timeout, then the wall
   clock (150 s free / 400 s paid).
5. Nothing anywhere records step 4's outcome. The cron job recorded success at step 1 (finding 4),
   `net._http_response` holds only step 3's timeout, and that row is deleted six hours later
   (finding 3c).

**So "has the sweep ever completed for a large account?" is not answered by the timeout, and the
timeout is not the reason to doubt it.** What the unset default costs is **observability, not
execution**: for ~145 of the 150 seconds the function may legitimately take, Postgres is not
listening, and the one artefact it leaves says "timed out" about a request that may well have gone on
to succeed. A longer `timeout_milliseconds` would not make the sweep finish; it would make
`net._http_response` able to tell whether it did. Whether that is worth doing, and what else
`prd/52` wants from its cron row, is the PRD's decision and not a vendor fact.

---

## 7. What this reading does **not** establish

Stated so none of it is mistaken for answered:

- **What happens to an HTTP server when a client times out and disconnects**, as a general matter.
  **[CURL-TIMEOUT-MS]**, **[CURL-TIMEOUT]**, **[CURL-ERRORS]**, both pg_net READMEs and
  **[SB-PGNET]** are **silent** — none of them has a sentence about the remote end. For *this*
  endpoint the answer comes from **[SB-EDGE]** and is specific to Supabase's Edge Function runtime;
  it must not be generalised to any other URL this project might ever `net.http_post`.
- **Which pg_net version is installed on this project** (finding 6a). Verifiable only by querying the
  database.
- **Whether the live `cron.job` row holds real values or the migration's placeholders**, and
  therefore whether the sweep has ever fired at all. Nothing was queried.
- **Whether `net._http_response` currently holds a sweep row**, and what its `error_msg` says. This
  is the single highest-value thing a user-run check would add: it would confirm finding 1's 5000
  from the vendor's own message text (finding 3b), and the right query is **[SB-PGNET]**'s
  `where "status_code" >= 400 or "error_msg" is not null`, **not** **[PGNET-README]**'s
  `where status_code >= 500`, which cannot match a timeout (finding 3a). It must be run **within six
  hours** of a run (finding 3c).
- **Any measured latency**, of the Edge Function or of MAL. Nothing was called. Consistent with
  **[SB-EDGE]**, whose own verdict is arithmetic for the same reason.
- **Whether `pg_net.ttl`, `pg_net.batch_size` or `pg_net.max_timeout_ms` have been altered from
  default on this project.** `select "name", "setting" from pg_settings where "name" like 'pg_net%';`
  — **[SB-PGNET]**'s own query — would say; it was not run. Defaults are assumed throughout.
- **When Supabase will correct the `2000` on [SB-PGNET]**, or whether `master`'s `5000` README and
  the `pg_net.max_timeout_ms` clamp will ship in a release. Both are unreleased as of this reading.
- **No `Last-Modified` was obtained for any source.** `supabase.com/docs/…` serves none, as
  **[SB-EDGE]** records; the curl man pages carry no date in body or footer; the GitHub files are
  dated by commit, given above.

---

## Verdict — what the unset argument is worth, in one paragraph

**`net.http_post`'s `timeout_milliseconds` defaults to 5000 — five seconds — stated verbatim in
`sql/pg_net.sql` at `v0.20.4` (the version Supabase's own image builds as default), identically at
`v0.20.5` and on `master`, and unchanged by any upgrade script.** Two first-party prose sources
disagree and are both wrong: pg_net's README said `1000` at the shipped version until it was
corrected on `master` on 2026-11-01, and **Supabase's own pg_net page still says `2000` as of its own
`Updated Nov 18, 2026`**. The value is applied as libcurl's `CURLOPT_TIMEOUT_MS`, an all-covering
client-side bound on "the libcurl transfer operation" that includes DNS, connect, TLS and
`curl_multi` queueing — **and curl's pages say nothing at all about the remote server, in either
direction.** Joined to `docs/research/supabase-edge-function-limits.md`, which already establishes
that an Edge Function keeps running after its caller is gone, the conclusion for the monthly sweep is
that **the five seconds has never truncated the sweep; it has only stopped Postgres watching it after
five of the up-to-150 seconds the function is entitled to take.** What it does cost is the record:
pg_net writes a `net._http_response` row with `timed_out = true`, `status_code` **NULL** (so the
README's own `status_code >= 500` query cannot find it) and `error_msg` reading "Timeout of 5000 ms
reached. Total time: …", and the worker deletes that row **six hours** later, 200 rows at a time and
only while it has other work. There is **no maximum on `timeout_milliseconds` in any released
version** — `pg_net.max_timeout_ms` (600000) exists only on `master` — and `0` means no timeout at
all. So the sweep's real unknowns stay unknown: a row saying "timed out" is the expected output of a
perfectly successful run, and after six hours there is no row at all.
