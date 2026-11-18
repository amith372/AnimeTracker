# PRD 37 — The grant that guardrail #2 does not mention

> ## SIGNED OFF 2026-11-18 — q1 read first and alone, and **it confirmed the threat and found a second one**
>
> Part of the "sign off all" sitting. **q1 was answered (yes) and executed the same day**:
> `docs/research/postgres-table-vs-column-grants.md`, with its index row. The claim this plan rests
> on was deliberately not asserted from memory, and the read settles it.
>
> **Privileges UNION. The suspicion was right.** PostgreSQL's `GRANT` page states it outright: a
> user may act on a column if they hold the privilege for **either** that column **or** the whole
> table. Neither level supersedes the other and the docs contain no precedence language anywhere.
> **So a later `grant select on public.mal_accounts to authenticated` would let any signed-in user
> read `access_token` for their own row** — RLS restricts rows, never columns. The sentence is
> substantively identical from 8.4 through 18, so whichever Postgres Supabase runs is irrelevant.
> **This fixes the plan's shape at three steps with a cumulative test**, which is what q1 was asked
> alone to decide.
>
> **The second finding, which this plan did not go looking for and must now carry.**
> `REVOKE ALL ON <table>` **also revokes the column grants** — `REVOKE`'s own Description says so:
> *"When revoking privileges on a table, the corresponding column privileges (if any) are
> automatically revoked on each column of the table, as well."* **So the obvious remedy for an
> accidental table grant is itself a defect**: `revoke all on public.mal_accounts from authenticated`
> would destroy the three-column grant as well, and `mal_link_status` — declared `security_invoker`
> — would stop returning anything. **Any migration that revokes must re-issue the column grant in
> the same migration**, and that sentence belongs in the migration's comment, not only here.
>
> **q2 — option 3.** Guardrail #2 names all three mechanisms (the row policy, the column grant, the
> view's `security_invoker`) **and** the `security definer` exception, written in
> `shared_libraries`' style: say what each one prevents. The reasoning to keep: a session that
> needed to be told to go read the migration has already decided to edit the table, so the guardrail
> must make the grant look load-bearing *at a glance*.
> **q3 — option 2:** `SPECS.md`:145 is reduced to a pointer rather than corrected, per `CLAUDE.md`'s
> own rule that a new decision replaces the old wording outright. **q5 — option 2 for the wording,
> option 4 in practice:** the test reads all seven granted tables, including the four that withhold
> `delete`, since a withheld `delete` silently returning is the same class of failure as a widened
> `select` and `api_cache`'s blast radius exceeds the account that triggers it — but **only
> `mal_accounts` has a guardrail describing it wrongly, so only that wording changes.**
> **q6 — option 3:** the reading is a `docs/research/` file, with a README line making clear the
> directory now covers database semantics as well as vendor policy and API facts. It is the first of
> its kind there.
>
> **q4 — option 2, and q3 is why option 4 is not added.** The test fails **closed**: every `grant`
> naming `mal_accounts` must carry a column list, and that list must contain no token column, so an
> unanticipated grant form fails rather than slips past. Option 4 — pinning that the documentation
> and the migration agree — was the one the PRD raised against its own recommendation, and it is
> **the right call to leave out only because q3 answered as it did**: with `SPECS.md`:145 reduced to
> a pointer there is one description of this mechanism instead of two, so the drift option 4 guards
> against has had its source removed. **If q3 is ever reversed, option 4 comes back with it.**
>
> **q7 — option 4, and option 3 is the limb that matters:** the user, in the SQL editor, as their own
> user, where **a refusal is the pass**. The read supplies the exact form and a trap:
> `has_column_privilege('authenticated','public.mal_accounts','access_token','SELECT')` is the best
> single assertion because it tests the union property rather than the grant implementing it. **And
> both `information_schema` views filter to rows where the current role is grantor, grantee or a
> member — so a connection that is none of those sees no rows and an "expect 0" passes for the wrong
> reason. The check must confirm the three-row column-grant baseline is visible before asserting the
> zero.** Correct state: **0** rows in `table_privileges`, **3** in `column_privileges`; the
> regression reads **1** and **6**.
>
> **Criterion 7 is unchanged and is the thing to hold onto: the code is right and the documentation
> is wrong.** No migration is edited, and the one edit this plan must never make is dropping the
> policy to vindicate the sentence.


**Plan 51. Written 2026-11-16 by round twenty-three of the asking, the second PRD of that sitting at
the user's request. NOT SIGNED OFF — seven questions, each with a recommendation. q1 is a vendor read
and is to be asked and answered alone, because what it returns decides what the other six cost.**

| | answer |
|---|---|
| **Q1** read Postgres' own `GRANT` reference before designing against it | open — **ask this one alone** |
| **Q2** what guardrail #2 should say instead | open |
| **Q3** whether `SPECS.md`:145 is corrected or reduced to a pointer | open |
| **Q4** what the test asserts, and over which files | open |
| **Q5** scope — `mal_accounts` alone, both column-granted tables, or the whole grant surface | open |
| **Q6** whether this becomes a `docs/research/` file | open |
| **Q7** what the check is | open |

**Round twenty-three's pick, and a candidate the round brought — the sixth time running.** The user
chose it over the two left on the list, both of which had been offered and passed over twice.

**Said plainly, because the rest of this file is detail:** guardrail #2 is one of six
non-negotiables, it describes the mechanism that keeps a user's MAL tokens out of their own browser,
and **it names the wrong mechanism.** It credits the protection to an absence (no RLS policy) and to
a view, when the thing actually doing the work is a **column-level `GRANT`** it never mentions.
Nothing in the repo tests that grant, and the plausible wrong edit — copying a table-level grant
pattern this repo uses three times elsewhere — would expose `access_token` and `refresh_token` to any
signed-in user for their own row.

**Adjacency, named rather than hidden.** This is the second documentation-accuracy plan in one
sitting, after plan 50. The user was told that before choosing. The distinction that makes it a
different plan: **plan 50's sites are dead citations with no behaviour behind them, and this one is a
live security boundary.** Plan 50's deliverable is a convention; this one's is a test over SQL.

---

## Problem

### What guardrail #2 claims

> *Phase 8+: MAL access/refresh tokens live server-side only, in Postgres' `mal_accounts` table —
> **RLS is deny-all (no policy)** and only a narrow, column-restricted view (`mal_link_status`,
> excluding the token columns entirely) **is ever readable by the owning user**; only Edge Functions
> running as `service_role` can read or write the actual tokens.*

The last clause is true. The two emphasised ones are false.

### What `20260807000002_mal_accounts.sql` actually does

```sql
alter table public.mal_accounts enable row level security;

create policy "mal_accounts_owner_select" on public.mal_accounts
  for select
  using (auth.uid() = user_id);

revoke all on public.mal_accounts from authenticated, anon;
grant select (user_id, mal_user_id, created_at) on public.mal_accounts to authenticated;
```

1. **There is a policy.** `mal_accounts_owner_select`, at line 26, is a `for select` policy keyed on
   `auth.uid() = user_id`. "Deny-all (no policy)" describes `mal_oauth_sessions` in the same file —
   which genuinely has none, and whose comment says so — not `mal_accounts`.
2. **The base table is readable by the owning user**, for `user_id`, `mal_user_id` and `created_at`,
   at line 31. So "only [the view] is ever readable by the owning user" is wrong: a client can
   `select user_id, mal_user_id, created_at from mal_accounts` directly and get their row.
3. **The protection is the column list in that grant**, and the guardrail does not mention column
   grants at all.

### The migration already says what the guardrail got wrong, in advance

Lines 23–25, directly above the policy:

> *Row-level: an owner may see their own row exists at all. **Column-level (below) is what actually
> keeps the tokens hidden** — a row-only policy would otherwise let a client `select access_token
> from mal_accounts` for their own row, **which defeats server-side custody entirely.***

So the correct account of the mechanism **is written down, in the file that implements it**, and the
guardrail that governs the subject contradicts it. The migration is right. `CLAUDE.md` is the file
every session loads, and the migration is read on demand by nobody in particular.

### Why the error points the wrong way

A wrong description is not automatically a risk. **This one is, because of its direction.** It
describes the real protection as redundant:

- A session that believes "RLS is deny-all (no policy)" may **add** a policy, seeing none to
  conflict with. Harmless on its own, but it is reasoning from a false premise about a security
  table.
- A session that believes the **view** is what withholds the tokens may treat the base-table grant
  as the loose end and "tighten" it — or, far more likely, **widen** it while doing something else.
  The grant looks like an oddity; the guardrail does not explain it; and the repo has a table-level
  grant pattern sitting right there to copy.

**The plausible wrong edit is one this repo performs three times.** `20260807000001_grants.sql`:8,
`20261019000000_reconcile_reviewed_at.sql`:29 and `20261019020000_series_drop_reason.sql`:42 all
issue `grant select, insert, update, delete on public.series to authenticated` — the ordinary
table-level form, re-issued after a column was added. Someone adding a column to `mal_accounts` and
following that precedent would write `grant select on public.mal_accounts to authenticated`, and —
**subject to q1** — a table-level select privilege is broader than a column list, so the token
columns become readable by the owning user from their own browser. No test fails. Nothing logs. The
symptom is nothing at all.

**That is the whole of why this is worth a plan**: the failure is silent, the guardrail invites it,
and the one artefact that would catch it does not exist.

### `SPECS.md` repeats it, and cites the guardrail for it

`SPECS.md`:145, inside §1's OAuth mechanics: *"stores the token pair in Postgres (`mal_accounts`,
**RLS deny-all + column-restricted**, see `CLAUDE.md` guardrail #2)"*. Half right — "column-restricted"
is the true half and is more than the guardrail itself manages — and the citation means the error
propagates from one file rather than having been made twice.

### The same mechanism is load-bearing in a second table, and it is documented properly there

`20261015010000_shared_libraries.sql`:72–73:

```sql
grant insert (user_id)      on public.shared_libraries to authenticated;
grant update (display_name) on public.shared_libraries to authenticated;
```

That migration's comment calls the grants *"a departure from every other table here and **the point
of this block rather than boilerplate**"*, and enumerates what each prevents:

- *"`insert (user_id)` only … `slug` and `created_at` come from their defaults. **A client that
  cannot name the column cannot choose a predictable slug**, so the PRD's 'impossible for a client
  bug to make predictable' is enforced by Postgres instead of by this paragraph."*
- *"`update (display_name)` only … **a slug can never be *changed*** — re-sharing after a revoke
  mints a fresh one through the default, which is what makes a revoked URL permanently dead rather
  than reassignable."*

**So `SPECS.md` §9's two load-bearing properties — an unpredictable slug and a permanently dead
revoked URL — rest on these two column grants**, and that file is the only place saying so. This is
the model for what guardrail #2 should look like, and it is evidence the repo understands the
mechanism perfectly well in one place while misdescribing it in another.

### Nothing tests any of it

**`__tests__/` holds 82 suites and 1163 tests. None reads a grant.** Four files mention
`mal_accounts`, all incidentally. The two precedents that show the shape is available here:

- **`__tests__/noLibraryWipe.test.ts`** walks the source tree and rejects a client delete filtered
  by anything other than one series' id — a security property asserted as a test, over text.
- **`__tests__/markAllWatched.test.ts`**:288 reads **one named migration file** and asserts over its
  SQL, beside assertions on the repository that calls it.

So the pattern exists, in both the walk-everything and the read-one-file forms, and the thing most
worth guarding is not guarded. **`__tests__/tasteProfileFunction.test.ts`** is the closest analogue
in intent: it asserts that `taste-profile` imports no MAL helper, because a compliance property had
to survive edits by people who would not remember why.

### And the deployed state cannot be read back from this machine

`supabase db dump` needs Docker, which is not installed here; the Supabase CLI is reachable only
through `npx` and live-project writes need the user. So **the migration files are the only readable
statement of what is actually deployed.** That cuts both ways and both ways matter:

- It raises the value of a test over the migration text, because that text is the only ground truth
  available to a session.
- It **limits** what any test here can honestly claim. A test reads the repo's intent, not the
  database. If a grant was ever changed by hand in the dashboard, no test in this repo would know.
  **The PRD must say that in the test's own comment** rather than let a future session believe a
  green suite means the live grants are correct.

---

## Success criteria

1. **Guardrail #2 describes the mechanism that exists**, naming the column-level grant as the thing
   that withholds the tokens, and no longer claiming "no policy" or that only the view is readable.
   Checked by reading it against `20260807000002_mal_accounts.sql` line by line.
2. **`SPECS.md`:145 does not contradict the migration**, per q3.
3. **A test fails if `mal_accounts`' token columns become readable by `authenticated`** — by a
   widened grant in that migration or any later one, per q1 and q4.
4. **A test fails if `shared_libraries`' `slug` becomes client-writable**, if q5 takes that table in.
5. **The test states what it cannot see.** Its comment says, in as many words, that it asserts the
   repo's migrations and not the deployed database, and why that limit exists on this machine.
6. **Mutation-checked**: each widening edit the test is meant to catch, applied one at a time, fails
   its own assertion and no other. Plan 46's `imagePayload.test.ts` is the standard.
7. **Zero behaviour change, and no migration is edited.** The grants are correct as they stand; this
   plan corrects the description of them and pins them. **A new migration is out of scope** — see
   Scope, and q1's second branch.

Criterion 7 is the one to hold onto. **The code is right and the documentation is wrong.** The
temptation in a plan like this is to change the code so the documentation becomes true — here that
would mean dropping the policy to make "deny-all" accurate, which would break
`mal_link_status` for the owning user and remove a working feature to vindicate a sentence.

---

## Scope

**In:**
- Guardrail #2's wording in `CLAUDE.md`, and `SPECS.md`:145 per q3.
- One test, placed and scoped by q4 and q5.
- A `docs/research/` file for q1's reading, if q6 says so.

**Explicitly out:**
- **Any change to a migration.** The grants, the policy and the view are all correct. If q1's reading
  turns up something that *is* wrong, that is a separate plan with a migration in it and goes back to
  the user — `CLAUDE.md` is explicit that a new category of decision about MAL-obtained data in
  Postgres is the user's, not a session's.
- **The `api_cache` policies.** Read while measuring this and they are sound: `select` to
  `authenticated, anon`, `insert`/`update` to `authenticated`, and **no delete policy at all**, with
  the comment explaining that one user must never be able to wipe a cache everyone shares. Nothing to
  fix, and it is already reasoned in writing.
- **Whether `mal_user_id` should be readable by the client at all.** It is one of the three things
  guardrail #6 puts inside §3(c)'s scope, and `CLAUDE.md` says adding or moving a category of
  MAL-obtained user data is the user's decision. **This plan describes where it is readable from; it
  does not propose moving it.** Raising it is legitimate and is not this plan.
- **A broad RLS audit.** The `security-review` skill exists for that and plan 24 already ran it. This
  is one guardrail, one mechanism, and the tables that mechanism holds up.
- **`mal_oauth_sessions`, `model_call_quota` and the rest of the schema**, except as q5's widest
  option reaches them.

---

## Constraints

- **Migrations are append-only, so a single-file test is not enough** — and this is the main design
  constraint. Reading `20260807000002_mal_accounts.sql` proves what that file says, not what the
  cumulative schema grants. A later `grant select on public.mal_accounts to authenticated` would
  leave a single-file assertion green. `markAllWatched.test.ts`'s read-one-named-file shape is
  therefore the wrong precedent here and `noLibraryWipe.test.ts`'s walk-everything shape is the right
  one.
- **A test that bans an SQL pattern must contain that pattern as a string** and so must exempt
  itself, exactly as `specsPointers.test.ts` and `sectionLabel.test.ts` already do.
- **SQL is not a regex-friendly language.** `grant select on public.mal_accounts`, `GRANT SELECT ON
  mal_accounts`, a schema-qualified vs bare name, newlines inside the statement, a `grant all`, a
  `security definer` function selecting the column on a caller's behalf — the test's reach has a
  real ceiling and q4 has to decide where it sits rather than implying completeness.
- **No figure or expectation is read off the implementation.** Standing rule. Every count in this
  PRD came from grep over the tree and is reproducible.
- **The repo's own house style for this kind of comment is set by
  `20261015010000_shared_libraries.sql`**: say what the grant prevents, not just what it permits.
  Guardrail #2's replacement wording should read like that block.

---

## Edge cases

- **A `security definer` function that returns a token.** RLS and column grants are both bypassed
  inside one. `mal_refresh_token_if_needed` is exactly such a function, by necessity — it reads and
  rotates the tokens inside a `SELECT … FOR UPDATE`. It is correct (service-role callers only), but
  it means **the column grant is not the only path to a token**, and a replacement guardrail that
  implies it is would be a new wrong description replacing the old one. Needs a clause.
- **A new column on `mal_accounts`.** A column grant does not extend to a column added later, so the
  fail-safe direction is the good one: a new column is simply unreadable until granted. Worth stating
  in the guardrail, because it is the one place where the current design is quietly better than the
  obvious alternative.
- **`revoke all … from authenticated, anon` ordering.** Line 30 revokes before line 31 grants. A
  later migration issuing only a grant, with no revoke, inherits whatever is already there. The test
  cannot reason about statement order across files; q4 should say so rather than pretend.
- **The view's `security_invoker = true`.** This is why `mal_link_status` cannot leak the excluded
  columns even though a view normally runs as its owner. It is a third mechanism, correct, and also
  unmentioned by guardrail #2. If the replacement wording names the grant and the policy but not
  this, it is two-thirds right instead of one-third.
- **A guest.** An anonymous session is a real `auth.uid()`, so `mal_accounts_owner_select` applies to
  it identically — and a guest has no row, so there is nothing to read. Worth one clause, since
  guardrail #6 makes a point of a guest having zero MAL exposure.

---

## Open questions

### Q1 — Read Postgres' own `GRANT` reference before designing against it? **Ask this one alone.**

The threat model rests on one claim: **a table-level `GRANT SELECT` is broader than a column-level
one, so a later table-level grant would expose the token columns.** That is my understanding of how
privileges combine, and **this PRD deliberately does not assert it as fact** — the standing rule in
this repo is "read the vendor's page, never answer from memory", and it has caught real errors (plan
47's safe zone, where Android's own two pages contradict each other; the `§3(e)` correction, where a
paragraph of this repo's own reasoning was wrong twice over).

Two sub-facts the read has to settle:
- **Do table-level and column-level privileges union, or does one supersede the other?** If they
  union, a later table-level grant is a live exposure and criterion 3 needs a cumulative test. If a
  column grant somehow constrains it, the risk is smaller and the test can be narrower.
- **What does `revoke all on <table>` do to existing column grants**, and what does a later grant
  with no revoke inherit?

**Recommendation: yes, read it, and read it before q2–q7 are put at all.** Per plan 46's lesson —
*when one question's answer changes what another question costs, ask them in separate rounds,
dependency first.* Here it is not a cost change but a **shape** change: if privileges union, q4's
test must scan every migration for a widening grant and criterion 3 is about the cumulative schema;
if they do not, the test is a one-file pin and this plan is two steps instead of three. **And q2's
replacement wording for a non-negotiable guardrail would be written against a guessed fact** — which
is precisely the failure the guardrail-reading rule exists to prevent. The `research` skill is
installed and is the tool for it.

### Q2 — What should guardrail #2 say?

Four shapes, in increasing length:

1. **Minimal correction.** Replace "RLS is deny-all (no policy)" with the policy plus the column
   grant, and drop "only [the view] is ever readable". Two sentences changed, nothing added.
2. **Name all three mechanisms** — the row policy, the column grant, and the view's
   `security_invoker` — and say which does what. Longer, and it is the honest account.
3. **Name the three and the `security definer` exception**, since `mal_refresh_token_if_needed`
   reaches the tokens by design and any account that omits it is incomplete in the same way the
   current one is.
4. **Point at the migration** instead of describing it: "the mechanism is
   `20260807000002_mal_accounts.sql`'s header comment; read it before touching that table."

**Recommendation: option 3, written in `shared_libraries`' style — say what each mechanism
prevents.** Option 1 produces a shorter sentence that is still an incomplete account of a
non-negotiable. Option 4 is tempting given `CLAUDE.md`'s own size discipline, and it is wrong here
for a specific reason: **guardrail #2's job is to stop a session making a bad edit, and a session
that needed to be told to go read the migration has already decided to edit the table.** The
guardrail has to carry enough to make the grant look load-bearing *at a glance*. That is the whole
failure being fixed.

### Q3 — `SPECS.md`:145: corrected, or reduced to a pointer?

It says "RLS deny-all + column-restricted" and cites the guardrail.

1. **Correct it in place** to match q2's wording.
2. **Reduce it to the citation** — "see `CLAUDE.md` guardrail #2" and nothing else — so there is one
   statement of the mechanism and one place to fix it next time.
3. **Leave it**, on the ground that "column-restricted" is already its load-bearing half.

**Recommendation: option 2.** It is the only one that makes the next error impossible rather than
merely corrected, and it is what `CLAUDE.md`'s own split rule argues for — *"a new decision replaces
the old wording outright… How a rule came to be lives in the commit."* Two files describing one
security mechanism is how this one got out of step in the first place. The counter-argument is real
and should be weighed: `SPECS.md` is read on demand and `CLAUDE.md` every session, so a reader of §1
loses the detail at the point of use. **If that matters more to you, option 1** — but then the test
in q4 should assert the two files agree, or this recurs.

### Q4 — What does the test assert, and over which files?

Four options, assuming q1 confirms privileges union:

1. **Walk every migration; fail on any table-level `grant` naming `mal_accounts`.** Catches the
   plausible wrong edit directly. Blind to `grant all`, to an unqualified table name, and to a
   `security definer` function.
2. **Walk every migration; fail unless every `grant` naming `mal_accounts` carries a column list**,
   and separately assert the column list contains no token column. Inverted, so it fails *closed* on
   a form nobody anticipated — a new grant syntax fails the test rather than slipping past it.
3. **Option 2, plus assert the client never selects a token column** — the `noLibraryWipe` half,
   over `src/` and `app/`.
4. **Option 2, plus pin that `CLAUDE.md`'s guardrail and `SPECS.md`:145 do not contradict the
   migration** — a documentation assertion of the kind `specsPointers`, `agentPointers` and
   `vendorFacts` already make.

**Recommendation: option 2, and state its ceiling in the test's comment.** Failing closed is the
whole value: this is a security grant, and a test that enumerates known-bad forms protects against
the edits someone already thought of. Option 3's client half is a weaker guard than it looks —
PostgREST would reject the select anyway, since the grant is the thing stopping it — so it tests the
mechanism's shadow. **Option 4 is genuinely attractive and is the one to raise against this
recommendation**, because it closes the loop that produced the bug: the guardrail drifted from the
migration and nothing noticed for months. If you want it, take option 2 *and* 4 and accept a
slightly larger test. **What must not happen is option 1**, which fails open.

### Q5 — Scope: one table, two, or the whole grant surface?

1. **`mal_accounts` only.** The tokens, and the guardrail that governs them.
2. **`mal_accounts` + `shared_libraries`** — both column-granted tables, each holding a documented
   security property (token custody; an unpredictable slug and a dead revoked URL).
3. **The whole grant surface.** Also the four tables that deliberately **withhold `delete`** from
   `authenticated` — `api_cache`, `user_library_meta`, `taste_profiles`, `recommendation_lists` —
   each for a stated reason, the `api_cache` one being that no single user may wipe a cache everyone
   shares. Verified 2026-11-16: all four withhold it, exactly as `shared_libraries`' comment claims.
4. **Options 2 and 3's assertions, but guardrail wording for `mal_accounts` only.**

**Recommendation: option 2 for the wording, option 4 in practice.** The grants are one designed
surface and the test that reads one can read all seven for nearly nothing — a withheld `delete` that
silently comes back is the same class of silent failure as a widened `select`, and `api_cache`'s is
the one with a blast radius beyond the account that triggers it. But **only `mal_accounts` has a
guardrail describing it wrongly**, so only that wording changes. Option 3's full version risks
becoming the broad RLS audit this plan put out of scope.

### Q6 — Does q1's reading become a `docs/research/` file?

`CLAUDE.md`'s Vendor facts section says settled vendor facts live there, one cited file per reading,
and that *"a question already answered there is cited, not re-fetched."* The index is
`docs/research/README.md`.

1. **Yes** — `docs/research/postgres-column-grants.md`, cited to Postgres' `GRANT` reference with the
   version read.
2. **No** — put the finding in the migration's comment and in guardrail #2, where someone touching
   the table will see it.
3. **Both**, the research file holding the citation and the guardrail holding the consequence.

**Recommendation: option 3, which is what the section already prescribes** — it is written for
exactly this (*"a fact that decides compliance is re-read rather than assumed"*), and a privilege
rule that decides whether tokens are exposed is that kind of fact. One caveat on the file itself:
`docs/research/` has held vendor *policy and API* readings so far, not database semantics, so this
would be the first of its kind there — worth a line in the README making clear what the directory
now covers.

### Q7 — What is the check?

Criterion 7 is zero behaviour change and no migration edited, so again there is nothing to press.
**And this one has a sharper problem than plan 50's:** the property the plan most wants to confirm —
that a token is not readable from a browser — **cannot be checked from this machine at all**, since
the live grants need either Docker or the user's own hands on the project.

1. **A read.** The user reads the new guardrail #2 against `20260807000002_mal_accounts.sql`'s first
   35 lines and confirms the file's own header comment and the guardrail now say the same thing.
2. **`npx jest && npx tsc --noEmit`** plus reading the new test's assertions and its stated ceiling.
3. **The real one, which only the user can run**: in the Supabase SQL editor, as their own signed-in
   user rather than as `service_role`, attempt `select access_token from mal_accounts` and confirm it
   is refused. This is the only check that tests the deployed database rather than the repo's
   intent.
4. **All three.**

**Recommendation: option 4, with option 3 as the one that actually matters and option 1 second.**
Options 1 and 2 confirm the repo is self-consistent; **option 3 is the only evidence that any of this
is true of the running system**, and it is cheap — one query, one expected refusal, no device, no
MAL account, no secret. It also settles the limit criterion 5 makes the test admit: if option 3
fails, the migrations are right and the deployed grants are not, which is a different and much more
urgent plan. **Write it so a refusal is the pass**, and say what the failure looks like — a returned
token value, not an error.

---

## Implementation plan

**Three steps if q1 confirms privileges union, two if it does not.**

### Step 1 — the sign-off, in two parts

**1a. Ask q1 alone**, and run the read with the `research` skill: primary source only, Postgres' own
`GRANT` reference, the version recorded, every claim cited to the page that owns it. Nothing else is
put this sitting.

**1b. Ask q2–q7** once the read is in hand, q2's wording written against what it returned rather
than against this file's recommendation. Record every answer into the table above, and correct this
file where an answer goes against a recommendation.

**Check:** none. Step 1 produces answers and, per q6, a `docs/research/` file plus its README line.

### Step 2 — the wording

One commit. Guardrail #2 rewritten per q2; `SPECS.md`:145 per q3. If q6 took option 3, this is the
commit that lands the research file and its index line, so the citation and the consequence arrive
together.

**Check:** the user reads the new guardrail #2 side by side with
`supabase/migrations/20260807000002_mal_accounts.sql` lines 1–35. Failure looks like a sentence in
the guardrail that the migration's own header comment contradicts — which is precisely the state
being fixed, so a reader who finds one has found the plan incomplete rather than a new bug.

### Step 3 — the test

Per q4 and q5. Walk the migrations, fail closed, exempt itself, and **state in its header what it
cannot see**: that it asserts the repo's migrations and not the deployed database, and why that limit
exists here. Mutation-check it — a widened grant on `mal_accounts`, a `grant all`, a dropped column
list, and (if q5 took them) a restored `delete` on `api_cache` — each applied alone, each failing its
own assertion and no other.

**Check:** per q7 option 4. The user runs `npx jest && npx tsc --noEmit`, reads the new test's
assertions and its ceiling clause, and then — the one that matters — opens the Supabase SQL editor
as their own user, not `service_role`, and runs `select access_token from mal_accounts`. **A refusal
is the pass.** Failure looks like a token value coming back, which would mean the migrations in this
repo are right and the deployed grants are not.
