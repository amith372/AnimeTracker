# Table-level vs column-level `GRANT SELECT` in PostgreSQL — primary-source reading

Read for **`prd/37` q1 (plan 51)**: the repo claims, in
`supabase/migrations/20260807000002_mal_accounts.sql`, that the column-restricted
`grant select (user_id, mal_user_id, created_at) on public.mal_accounts to authenticated` is what
keeps the MAL tokens hidden, and therefore that a later table-level
`grant select on public.mal_accounts to authenticated` would be **broader** and would expose
`access_token` / `refresh_token`. **The claim is correct, and PostgreSQL states it in three
independent places.** The second sub-fact — what `revoke all on <table>` does to column grants — is
also stated outright, and is a trap in the opposite direction.

- **Sources, all read in full:**
  1. https://www.postgresql.org/docs/current/sql-grant.html — the **`GRANT` reference**, section
     **"Notes"**. Cited below as **[GRANT]**.
  2. https://www.postgresql.org/docs/current/sql-revoke.html — the **`REVOKE` reference**, section
     **"Description"**. Cited below as **[REVOKE]**.
  3. https://www.postgresql.org/docs/current/ddl-priv.html — **5.8. Privileges**, the chapter that
     owns the ACL display format and the `\dp` worked example. Cited below as **[DDL]**.
  4. https://www.postgresql.org/docs/current/functions-info.html — **9.27.2. Access Privilege
     Inquiry Functions**, Table 9.72. Cited below as **[FUNCS]**.
  5. https://www.postgresql.org/docs/current/infoschema-table-privileges.html — **35.53.
     `table_privileges`**. Cited below as **[IS-TAB]**.
  6. https://www.postgresql.org/docs/current/infoschema-column-privileges.html — **35.15.
     `column_privileges`**. Cited below as **[IS-COL]**.
  7. https://www.postgresql.org/docs/current/catalog-pg-class.html (**52.11. `pg_class`**) and
     https://www.postgresql.org/docs/current/catalog-pg-attribute.html (**52.7. `pg_attribute`**) —
     for where each kind of grant is physically stored. Cited as **[CAT-CLASS]** / **[CAT-ATTR]**.
  8. `src/backend/catalog/information_schema.sql` at `REL_18_STABLE` — the **actual SQL text of the
     two `information_schema` views**, read because **[IS-TAB]** is silent on the question a test
     needs answered (finding 6). Cited below as **[SRC]**, with line numbers. **Read from the
     official read-only mirror, not the primary host — see limitation 3.**
- **Versioned pages also fetched, to answer "is this version-dependent?"** (finding 5):
  `/docs/{8.4,9.0,9.1,9.2,9.3,9.4,9.5,9.6,10,12,15,16,17,18}/sql-revoke.html` and
  `/docs/{8.4,9.0,9.2,9.3,12,16,17,18}/sql-grant.html`.
- **Read:** 2026-11-18. Every `/docs/current/` URL above resolved to **PostgreSQL 18** (the pages'
  own breadcrumb reads `Documentation → PostgreSQL 18`, and the version selector marks `Current
  (18)`), so **[GRANT]** etc. and `/docs/18/…` are the same bytes.
- **Each source's own stated date — and the silence that is the honest answer:**
  **No page on postgresql.org/docs carries a last-updated line, and none serves a `Last-Modified`
  header.** Checked: the response headers for all six doc pages carry `Date`, `Age`, `X-Varnish` and
  `Strict-Transport-Security` and **no `Last-Modified`**; the page bodies carry only a site-wide news
  banner (`November 12, 2026: PostgreSQL 18.7, 17.12, 16.16, 15.20, 14.25, and 19 RC 2 Released!`)
  and a footer `Copyright © 1996-2026 The PostgreSQL Global Development Group`. This is the same
  silence `mal-api-v2-fields.md` records for MAL's reference, and it is handled the same way:
  **where a page has no date, the date of the commit that last touched its source file is given
  instead**, and labelled as such.
  - **[GRANT]** ← `doc/src/sgml/ref/grant.sgml` — last commit **2024-04-13**, `68ba46dfe38c`
    ("Correct \"improve role option documentation\".")
  - **[REVOKE]** ← `doc/src/sgml/ref/revoke.sgml` — last commit **2024-03-13**, `ecb0fd33720f`
    ("Reintroduce MAINTAIN privilege and pg_maintain predefined role.")
  - **[DDL]** ← `doc/src/sgml/ddl.sgml` — last commit **2026-07-20**, `545e2a9d74c3` ("doc: Granting
    TRIGGER or REFERENCES on table is dangerous.")
  - **[IS-TAB]** / **[IS-COL]** ← `doc/src/sgml/information_schema.sgml` — last commit
    **2026-11-03**, `3b859f171514` ("doc: Fix column name in routine_sequence_usage documentation")
  - **[SRC]** ← `src/backend/catalog/information_schema.sql` — last commit **2025-01-11**,
    `ca87c415e2fc` ("Add support for NOT ENFORCED in CHECK constraints")
  - **All five commit dates were cross-checked on the primary host**, `git.postgresql.org`'s
    `a=history` view for each path at `hb=REL_18_STABLE`, and all five agree with the mirror.

**How it was read, and its limitations.**

1. Every page was pulled with `curl` and read locally. postgresql.org publishes no plain-text or
   Markdown form of the docs, so each page was de-tagged with a local script and read as text; sizes
   after stripping: **[GRANT]** 16,113 B, **[REVOKE]** 10,708 B, **[DDL]** 15,150 B, **[FUNCS]**
   60,524 B, **[IS-TAB]** 2,361 B, **[IS-COL]** 2,399 B. **Every quoted string below is those
   bytes**, and each was re-checked against the rendered HTML before quoting.
2. **Every "the docs are silent" claim below came from a case-insensitive count over the whole
   downloaded file**, not from reading impression, and the counted term is named where it matters.
3. **One real limitation.** `git.postgresql.org`'s `gitweb` returns **`HTTP/1.1 429 Blob temporarily
   disabled.`** for both `a=blob_plain` and `a=blob`, so the *text* of `information_schema.sql`
   could not be read from the primary host. It was read from
   `raw.githubusercontent.com/postgres/postgres/REL_18_STABLE/…` — the project's official read-only
   mirror, 113,997 B — and the mirror's identity was checked the only way the primary host allowed:
   the commit that last touched that path, and its date, match on both hosts. **So finding 6 rests
   on a mirror's bytes.** It is reported that way rather than as a primary-host read, and findings
   1–5 do not depend on it.
4. **The SQL standard text was not read.** ISO/IEC 9075 is not published freely, and no attempt was
   made to obtain it. `information_schema.sql` labels the two views with their standard clause
   numbers (`/* 6.20 COLUMN_PRIVILEGES */`, `/* 6.64 TABLE_PRIVILEGES */`), so a future reading that
   does have the standard knows where to look — but **nothing below is sourced to the standard**,
   and no claim here needed it: PostgreSQL states the behaviour itself.
5. **Nothing was run against a database.** No migration, no `psql`, no Supabase call. Everything
   below is documented behaviour, not observed behaviour, and finding 8 says what an actual test
   would add.

---

## 1. Finding — table-level and column-level privileges **UNION**. The check is a disjunction, and **[GRANT]** says so in one sentence.

**[GRANT]**, under **"Notes"**, verbatim:

> A user may perform SELECT, INSERT, etc. on a column if they hold that privilege for **either** the
> specific column **or** its whole table. Granting the privilege at the table level and then
> revoking it for one column will not do what one might wish: the table-level grant is unaffected by
> a column-level operation.

(Emphasis added; the "either … or" is the page's own wording.)

**That is the whole answer to sub-fact 1.** Neither level supersedes or constrains the other. There
is no narrowing: a column-level grant does not cap what a table-level grant gives, and the docs
contain **no language of precedence anywhere** — a case-insensitive search of **[GRANT]**,
**[REVOKE]** and **[DDL]** for `overrid`, `supersed` and `replace` returns **exactly one hit across
all three files**, and it is about `ALTER DEFAULT PRIVILEGES` ("these default privilege settings can
be overridden using the ALTER DEFAULT PRIVILEGES command", **[DDL]** §5.8), not about table vs
column.

**[FUNCS]** states the same rule twice more, as the contract of the two functions that implement the
check — **9.27.2, Table 9.72**, verbatim:

> `has_column_privilege` ( [ *user* `name` or `oid`, ] *table* `text` or `oid`, *column* `text` or
> `smallint`, *privilege* `text` ) → `boolean`
> Does user have privilege for the specified table column? **This succeeds either if the privilege is
> held for the whole table, or if there is a column-level grant of the privilege for the column.**

> `has_any_column_privilege` ( … ) → `boolean`
> Does user have privilege for any column of table? **This succeeds either if the privilege is held
> for the whole table, or if there is a column-level grant of the privilege for at least one
> column.**

And **[DDL]** §5.8, defining the table-level `SELECT` privilege, verbatim:

> Allows SELECT from **any column, or specific column(s)**, of a table, view, materialized view, or
> other table-like object.

So three pages, written by different hands at different times, agree. **This is settled, not
inferred.**

### What a client can select after each combination

Stated precisely, for `public.mal_accounts` as the repo defines it — six columns: `user_id`,
`mal_user_id`, `access_token`, `refresh_token`, `access_token_expires_at`, `created_at` — and for the
role `authenticated`. Rows are separately restricted by the RLS policy `mal_accounts_owner_select`
(`auth.uid() = user_id`); **RLS restricts rows, never columns**, so "which columns" is decided
entirely by the grants below.

| Grants held by `authenticated` | Columns it can `select` |
|---|---|
| **Column-level only** (today): `grant select (user_id, mal_user_id, created_at)` | **Exactly those 3.** A `select access_token` fails. |
| **Table-level only**: `grant select on mal_accounts` | **All 6**, tokens included. |
| **Both** (the accident `prd/37` q1 is about) | **All 6**, tokens included — the union, per finding 1. The column grant adds nothing and subtracts nothing. |
| **Neither** (after `revoke all`) | **None.** |

**So the repo's security claim is confirmed.** A later `grant select on public.mal_accounts to
authenticated` is strictly broader than the column grant, and it would let any signed-in user read
`access_token` and `refresh_token` **for their own row** — which is the entire content of
server-side token custody, since the rest of Phase 8 exists to keep a token off the device. The
migration's own comment ("a row-only policy would otherwise let a client `select access_token from
mal_accounts` for their own row, which defeats server-side custody entirely") is right, and holds
for a table-level `GRANT` for the same reason it holds for a missing column restriction.

## 2. Finding — `REVOKE ALL ON <table>` **does** remove existing column-level grants. **[REVOKE]** states it, and it is not version-dependent.

**[REVOKE]**, under **"Description"**, verbatim:

> **When revoking privileges on a table, the corresponding column privileges (if any) are
> automatically revoked on each column of the table, as well.** On the other hand, if a role has been
> granted privileges on a table, then revoking the same privileges from individual columns will have
> no effect.

Both halves matter, and they are **not** symmetric:

- **Table → column: a revoke reaches down.** `revoke all on public.mal_accounts from authenticated`
  removes the table-level privileges *and* the column-level ones. "ALL" covers `SELECT`, `INSERT`,
  `UPDATE` and `REFERENCES`, which is every privilege type that can be held per-column (**[IS-COL]**
  names the four), so **`REVOKE ALL` leaves no column grant standing.**
- **Column → table: a revoke does not reach up.** Revoking a privilege from individual columns has
  no effect on a table-level grant — the same fact **[GRANT]**'s Notes state from the other side
  ("the table-level grant is unaffected by a column-level operation").

### Why that is a trap for this repo, and not merely a fact

`20260807000002_mal_accounts.sql` lines 30–31 read:

```sql
revoke all on public.mal_accounts from authenticated, anon;
grant select (user_id, mal_user_id, created_at) on public.mal_accounts to authenticated;
```

That order is correct and deliberate: the `revoke` clears whatever the role had, then the column
grant is the only thing left. **But the same mechanism bites in reverse.** If a future session ever
tries to undo an accidental table-level grant by issuing `revoke all on public.mal_accounts from
authenticated` *alone*, finding 2 says that revoke also destroys the three-column grant — and
`public.mal_link_status` is declared `with (security_invoker = true)` precisely so that it enforces
the *querying* role's column grants, so the view would stop returning anything to `authenticated`
and "is MAL linked?" would break. **The column grant must be re-issued in the same migration as any
such revoke.** This is a documented consequence of the sentence above, not a guess.

## 3. Finding — a later table-level `GRANT` **inherits nothing and overrides nothing: it only adds**.

`GRANT` has no replace semantics. **[DDL]** §5.8, verbatim, on what the first privilege statement on
an object does:

> The first GRANT or REVOKE on an object will instantiate the default privileges (producing, for
> example, `miriam=arwdDxt/miriam`) and then **modify them per the specified request**.

"Modify", not "replace" — and **[DDL]**'s worked `\dp` example shows a table-level grant and a
column-level grant coexisting on the same table, in different display columns. Verbatim, the example
and its output:

```
GRANT SELECT ON mytable TO PUBLIC;
GRANT SELECT, UPDATE, INSERT ON mytable TO admin;
GRANT SELECT (col1), UPDATE (col1) ON mytable TO miriam_rw;
```

> ```
> => \dp mytable
>                                   Access privileges
>  Schema |  Name   | Type  |   Access privileges    |   Column privileges   | Policies
> --------+---------+-------+------------------------+-----------------------+----------
>  public | mytable | table | miriam=arwdDxtm/miriam+| col1:                +|
>         |         |       | =r/miriam             +|   miriam_rw=rw/miriam |
>         |         |       | admin=arw/miriam       |                       |
> (1 row)
> ```

Two separate display columns, because they are two separate catalog columns — **[CAT-CLASS]**, 52.11,
on `pg_class`:

> `relacl` `aclitem[]` — Access privileges; see Section 5.8 for details

and **[CAT-ATTR]**, 52.7, on `pg_attribute`:

> `attacl` `aclitem[]` — **Column-level access privileges, if any have been granted specifically on
> this column**

A table-level `GRANT` writes `pg_class.relacl`; a column-level `GRANT` writes
`pg_attribute.attacl`. **So after an accidental table-level grant, both entries exist**, and the
effective access is the union of finding 1.

**One inferential step, flagged rather than hidden.** The docs state explicitly that a *column-level
operation* leaves a table-level grant alone (**[GRANT]**) and that a *table-level revoke* clears
column grants (**[REVOKE]**). **No page states in so many words that a table-level `GRANT` leaves
existing column-level grants in place.** That it does follows from the two catalog columns being
distinct (**[CAT-CLASS]** / **[CAT-ATTR]**), from `GRANT` modifying rather than replacing
(**[DDL]**), and from the `\dp` example showing both kinds coexisting — but it is a three-step
chain, not a quoted sentence, and finding 1 makes it moot for *access* anyway. **It is not moot for
finding 2's trap**, which is the only place it is load-bearing: if a stale `attacl` entry did *not*
survive a table-level grant, a later blanket `revoke all` would have nothing extra to destroy. A
one-line `psql` check (`select attacl from pg_attribute …` after a table-level grant) would settle
it; nothing here ran one.

## 4. Finding — `ALL PRIVILEGES` at table level has no column-level meaning to inherit

Worth recording because a reader might expect `GRANT ALL` to somehow respect a narrower column
grant. It does not, and the grammars are simply disjoint. **[GRANT]**, synopsis, verbatim — the
table form:

> ```
> GRANT { { SELECT | INSERT | UPDATE | DELETE | TRUNCATE | REFERENCES | TRIGGER | MAINTAIN }
>     [, ...] | ALL [ PRIVILEGES ] }
>     ON { [ TABLE ] table_name [, ...]
>          | ALL TABLES IN SCHEMA schema_name [, ...] }
> ```

and the column form:

> ```
> GRANT { { SELECT | INSERT | UPDATE | REFERENCES } ( column_name [, ...] )
>     [, ...] | ALL [ PRIVILEGES ] ( column_name [, ...] ) }
>     ON [ TABLE ] table_name [, ...]
> ```

The column form requires an explicit `( column_name … )` list on every privilege. There is no form
that means "all privileges, restricted to the columns already granted". **[DDL]** §5.8 also notes
that no privileges are granted to `PUBLIC` by default on "tables, table columns" — so nothing is
inherited from a default either.

## 5. Finding — **not version-dependent**, and that was checked rather than assumed

The sub-fact asked whether `REVOKE`'s behaviour toward column grants varies by version. It does not,
across the whole life of the feature (column-level privileges arrived in PostgreSQL 8.4, the oldest
version whose docs are online).

- **[GRANT]**'s union sentence is present in **every** version checked — 8.4, 9.0, 9.2, 9.3, 12, 16,
  17, 18 — and is **substantively unchanged**. Only the pronouns were modernized. 8.4, verbatim:
  > A user may perform SELECT, INSERT, etc. on a column if **he** holds that privilege for either the
  > specific column or its whole table. Granting the privilege at the table level and then revoking
  > it for one column will not do what **you** might wish: the table-level grant is unaffected by a
  > column-level operation.

  versus 18's "if **they** hold" / "what **one** might wish". **No change of meaning in nine major
  versions.**
- **[REVOKE]**'s *first* half — the one that answers sub-fact 2 — is present **verbatim and
  identical** from 8.4 through 18: `When revoking privileges on a table, the corresponding column
  privileges (if any) are automatically revoked on each column of the table, as well.` Checked in
  8.4, 9.0, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 10, 12, 15, 16, 17, 18.
- **[REVOKE]**'s *second* half — "On the other hand, if a role has been granted privileges on a
  table, then revoking the same privileges from individual columns will have no effect." — is a
  later **documentation** addition: **absent** in 8.4, 9.0 and 9.1, **present** from **9.2** onward.
  That is a clarification of the converse direction, not a behaviour change; 8.4's **[GRANT]** page
  already stated the same thing ("the table-level grant is unaffected by a column-level operation").

**For this repo that means the version Supabase happens to run is irrelevant to both sub-facts.**
Every PostgreSQL that has column-level privileges at all behaves this way.

## 6. Finding — the two `information_schema` views represent these cases **asymmetrically**, and only one of them can prove a table-level grant is absent

This is the finding a test needs, and it is the one place the docs alone are not enough.

**`column_privileges` deliberately conflates the two cases.** **[IS-COL]**, 35.15, verbatim — and
the second sentence is the important one:

> The view `column_privileges` identifies all privileges granted on columns to a currently enabled
> role or by a currently enabled role. There is one row for each combination of column, grantor, and
> grantee.
>
> **If a privilege has been granted on an entire table, it will show up in this view as a grant for
> each column**, but only for the privilege types where column granularity is possible: SELECT,
> INSERT, UPDATE, REFERENCES.

**[IS-TAB]**, 35.53, verbatim, says nothing corresponding:

> The view `table_privileges` identifies all privileges granted on **tables or views** to a currently
> enabled role or by a currently enabled role. There is one row for each combination of table,
> grantor, and grantee.

**So the docs state the table→column expansion and are silent on the reverse.** The silence is
real: a case-insensitive search of the whole 2,361-byte **[IS-TAB]** page for `column` finds the
word only in the table-definition boilerplate (`Column Type`, `table_catalog`, …) — **the page never
says whether a column-level grant produces a row here.** That is exactly the question a test asks,
so **[SRC]** was read to answer it.

**[SRC]**, `src/backend/catalog/information_schema.sql`, `CREATE VIEW table_privileges` (line 1884),
reads its privileges from **one** place:

```sql
    FROM (
            SELECT oid, relname, relnamespace, relkind, relowner,
                   (aclexplode(coalesce(relacl, acldefault('r', relowner)))).* FROM pg_class
         ) AS c (oid, relname, relnamespace, relkind, relowner, grantor, grantee, prtype, grantable),
```

`pg_class.relacl` and nothing else. **`pg_attribute.attacl` is not referenced anywhere in the view.**
So a column-level-only grant produces **zero rows** in `table_privileges`.

`CREATE VIEW column_privileges` (line 564) is, as **[IS-COL]** advertises, a `UNION` of both:

```sql
           FROM (SELECT oid, relname, relnamespace, relowner,
                        (aclexplode(coalesce(relacl, acldefault('r', relowner)))).*
                 FROM pg_class
                 WHERE relkind IN ('r', 'v', 'f', 'p')
                ) pr_c (…),
                pg_attribute a
           WHERE a.attrelid = pr_c.oid AND a.attnum > 0 AND NOT a.attisdropped
           UNION
           SELECT …
           FROM (SELECT attrelid, attname, (aclexplode(coalesce(attacl, acldefault('c', relowner)))).*
                 FROM pg_attribute a JOIN pg_class cc ON (a.attrelid = cc.oid)
                 WHERE attnum > 0 AND NOT attisdropped
                ) pr_a (…),
```

The table ACL crossed against every live column, **`UNION`**-ed with the column ACLs. Note it is
`UNION`, not `UNION ALL`: where both a table-level and a column-level `SELECT` grant exist **from the
same grantor to the same grantee**, the overlapping rows **deduplicate**, so the "both" case is
byte-identical in this view to the "table-level only" case.

### What that means for a test, stated as a table

For `mal_accounts` (6 columns), grantee `authenticated`, `privilege_type = 'SELECT'`:

| State | rows in `table_privileges` | rows in `column_privileges` |
|---|---|---|
| **Column-level only** (correct, today) | **0** | **3** — `user_id`, `mal_user_id`, `created_at` |
| **Table-level only** (the regression) | **1** | **6** — every column, tokens included |
| **Both** (the accident) | **1** | **6** — `UNION` collapses the duplicates |
| **Neither** | 0 | 0 |

**So: `table_privileges` is the view a regression test should read, and `column_privileges` is the one
it should not read alone.** A test that only asserts "the three safe columns appear in
`column_privileges`" passes in every row of that table including the two bad ones. A test that
asserts **zero** rows in `table_privileges` for `(mal_accounts, authenticated, SELECT)` fails exactly
on the regression `prd/37` q1 is about. Reading `column_privileges` is still worth doing as the
second assertion — **a count of 3, not merely the presence of 3** — since 6 catches the same
regression from the other side.

**Two conditions on either read, both documented.** First, **both views filter by who is asking** —
**[IS-TAB]** and **[IS-COL]** each say "to a currently enabled role or by a currently enabled role",
and **[SRC]** implements it identically in both views:

```sql
          AND (pg_has_role(u_grantor.oid, 'USAGE')
               OR pg_has_role(grantee.oid, 'USAGE')
               OR grantee.rolname = 'PUBLIC');
```

`authenticated` is a Supabase group role, so a connection that is **not** a member of it and **not**
superuser/owner sees **no rows at all** — and a test reading an empty result would then "pass" for
the wrong reason. **A test must connect as a superuser, as the table owner, or as a member of
`authenticated`, and should assert the 3-column baseline is visible before asserting the 0.**
Second, `relkind IN ('r','v','f','p')` in both views means neither covers a materialized view
(`relkind = 'm'`); irrelevant for `mal_accounts`, noted so it is not rediscovered.

## 7. Finding — the direct, documented test is `has_column_privilege`, and it is simpler than either view

Because finding 1's union is precisely what `has_column_privilege` implements (**[FUNCS]**, quoted in
finding 1), the single clearest assertion of the security property — not of the grant that happens to
implement it — is:

```sql
select has_column_privilege('authenticated', 'public.mal_accounts', 'access_token',  'SELECT'),
       has_column_privilege('authenticated', 'public.mal_accounts', 'refresh_token', 'SELECT');
```

Both must be **false**, and per **[FUNCS]** they become true under *either* a column grant on the
token column *or* any table-level grant — which is the whole property, in one call, with no
view-visibility caveat about group membership. **[FUNCS]**, 9.27.2, verbatim, on the name argument:

> the user whose privileges are being inquired about can be specified by name or by OID
> (`pg_authid.oid`), or if the name is given as `public` then the privileges of the PUBLIC
> pseudo-role are checked.

so naming the group role `authenticated` is supported. Recommended as the **primary** assertion, with
the `table_privileges` count-zero from finding 6 as the corroborating one — the function proves the
property, the view proves *why*, and the pair distinguishes "tokens unreachable" from "tokens
unreachable today by accident".

## 8. What this reading does **not** establish

So the next session does not over-read it:

- **Nothing was executed.** No `psql`, no migration, no Supabase call — see limitation 5. Every
  statement above is PostgreSQL's documented contract. The one claim with an inferential step in it
  is flagged at the end of finding 3, and a single `select attacl from pg_attribute` would close it.
- **The `UNION`-dedup detail in finding 6 is qualified "same grantor, same grantee".** In this repo
  both grants come from the migration, so the grantor is the same role (the owner) and the
  qualification holds — but a grant issued later by a *different* grantor would appear as a separate
  `aclitem` and therefore a separate row. **[DDL]** §5.8, verbatim: "If `calvin` also has some
  privileges on the same object granted by a different grantor, those would appear as a separate
  aclitem entry."
- **`service_role` is out of scope and unchanged.** `20260807000003_service_role_grants.sql` grants
  it table-level `select, insert, update, delete` on `mal_accounts` deliberately; the migration
  comment that it "bypasses RLS and column grants entirely" is a statement about Supabase's role
  configuration, **not** about anything on these PostgreSQL pages, and was not checked here.
- **The SQL standard was not consulted** (limitation 4). If a future question turns on standard
  conformance rather than on PostgreSQL's behaviour, this file does not answer it.
