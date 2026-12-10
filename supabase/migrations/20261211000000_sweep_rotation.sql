-- Plan 81: the monthly sweep continues where the last run stopped, instead of restarting from the
-- top of the same list every month.
--
-- **The bug.** `mal-monthly-sync`'s cron path read accounts with `.order('user_id')` and swept them
-- under a 120-second budget, and the per-account loop read that account's eligible series with no
-- `order` at all. When the budget ran out — which is the case the budget exists for — the sweep
-- stopped wherever it had got to and the next run **started from the same place**. So the accounts
-- (and, within an account, the series) at the far end of a fixed order were never swept at all:
-- not late, not occasionally, but never, month after month. A user whose `user_id` sorted last
-- would never be told about a new season.
--
-- The budget work (plan 66 step 3) made the sweep stop honestly and say so. It did not make the
-- *next* run pick up anywhere different, which is this fix.
--
-- **The mechanism: two nullable timestamps, ordered oldest-first, stamped after each unit is
-- attempted.** `nulls first` means a row that has never been swept outranks every row that has,
-- so a fresh account or a newly added series is picked up on the next run rather than waiting out
-- a rotation. Both columns are nullable with no default, so every existing row starts as
-- "never swept" and the first run after this migration behaves exactly like the old one — the
-- rotation establishes itself as that run stamps its way through.
--
-- **Why `timestamptz` rather than a counter or a boolean cursor**: a timestamp needs no reset pass
-- (a "swept this cycle" flag would need clearing at the start of each cycle, which is a second
-- failure mode and a second thing to get wrong) and it is independently readable — "when was this
-- account last looked at" is a question worth being able to answer.

-- `mal_accounts` — the account-level rotation.
--
-- **Deliberately NOT granted to any client role, and this is CLAUDE.md guardrail #2's territory.**
-- That table's tokens are withheld by a *column* grant naming exactly three columns
-- (`20260807000002_mal_accounts.sql`:36), and table and column privileges **union** with no
-- precedence, so a table-level `grant select on public.mal_accounts` here would hand both token
-- columns to every signed-in user. A new column on this table is unreadable by `authenticated`
-- until a grant names it — the fail-safe direction — and nothing client-side has any use for this
-- value, so no grant is issued. `service_role` already holds a table-level grant
-- (`20260807000003_service_role_grants.sql`:7), which is the Edge Function's credential and the only
-- reader this needs. `__tests__/clientGrants.test.ts` fails if a later migration grants it anyway.
alter table public.mal_accounts add column if not exists last_swept_at timestamptz;

-- `series` — the within-account rotation, so a long library does not re-sweep its own first
-- hundred shows every month while its tail is never reached.
--
-- No grant needed here for the opposite reason: `series` carries a **table-level** grant to
-- `authenticated` (`20260807000001_grants.sql`:8), so a new column is covered by it automatically.
-- That is safe on this table — it holds no secret — and it is why the three previous columns added
-- to `series` needed no grant either. The client never selects this column regardless:
-- `SERIES_COLUMNS` in `src/repositories/seriesMapping.ts` is an explicit list, not `*`, so the
-- column is invisible to every screen.
alter table public.series add column if not exists last_swept_at timestamptz;

-- The index the cron's ordering reads. Partial, on `nulls first` order, because the query is
-- always "the oldest-swept series for one user": the leading `user_id` is what makes it usable for
-- that, and without it Postgres would sort a whole-table scan per account.
--
-- `series` already carries a `user_id` index for RLS' sake; this one is the composite the sweep's
-- `order by` actually wants, and it matters in proportion to library size rather than to account
-- count, which is the direction that grows.
create index if not exists series_sweep_rotation_idx
  on public.series (user_id, last_swept_at asc nulls first, id asc);

-- The account-level twin. Small table, so this is about correctness of plan shape rather than
-- speed — but a sort that reads an index is a sort that cannot be the thing that spends the budget.
create index if not exists mal_accounts_sweep_rotation_idx
  on public.mal_accounts (last_swept_at asc nulls first, user_id asc);
