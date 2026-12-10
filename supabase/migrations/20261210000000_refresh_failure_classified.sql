-- Plan 80 step 2: a failed MAL token refresh is classified before the link is dropped.
--
-- **What was wrong.** `mal_refresh_token_if_needed` treated *every* 400 and *every* 401 from MAL's
-- token endpoint as a dead refresh token and deleted the whole `mal_accounts` row — tokens and all
-- — recording nothing about why. Two consequences, and the second is the expensive one:
--
--   1. **A misconfiguration unlinked everybody.** OAuth2 (RFC 6749 §5.2) answers a bad or unknown
--      `client_id` with `invalid_client` and a wrong-shaped request with `invalid_request`, both at
--      400/401 — the same statuses as `invalid_grant`. So a mistyped or rotated `MAL_CLIENT_ID`
--      secret presented to the user as "your MyAnimeList link is gone", on every account that
--      happened to refresh while it was wrong, and the only remedy was for each of them to re-link
--      by hand. The server-side condition was transient; the damage it did was not.
--   2. **Nothing said which had happened.** The `delete` was silent, so after the fact there was no
--      way to tell a month-old refresh token (expected — MAL's refresh tokens last one month, which
--      is why this path is reached at all) from a broken deployment. The row that would have
--      answered the question was the row being deleted.
--
-- **What this changes.** The response body's `error` code decides, not the status:
--
--   - `invalid_grant` — the refresh token is genuinely dead and MAL will never accept it again.
--     Drop the link, exactly as before. The user re-links from the client.
--   - any other 4xx — raise, and **keep the row**. The link is probably fine; something about the
--     request or the client registration is not, and that is a thing to fix rather than a thing to
--     unlink hundreds of accounts over. The caller already handles a raised exception as "refresh
--     failed", which is the 5xx branch's existing behaviour.
--   - a body with no readable `error` code at all — also keep the row. Deleting on an unparseable
--     body is the old bug wearing a narrower condition: absence of evidence is not `invalid_grant`.
--
-- The 4xx range replaces the old `= 400 or = 401` test, which is a widening with no behaviour
-- change attached: a 403 or a 429 previously fell through to the transient branch and raised while
-- keeping the row, and it still raises while keeping the row — it now also gets a log line.
--
-- **What is logged, and what is deliberately not.** `raise log` carries the HTTP status and MAL's
-- own `error` code, which is what makes the two cases above distinguishable after the fact. It
-- carries **no token, no `user_id` and no MAL id**: tokens are the secret this whole table exists
-- to hold (CLAUDE.md guardrail #2), and a MAL identifier is inside guardrail #6's scope — the same
-- reason `mal-oauth-callback` prints nothing in its failure path (`prd/38` constraint 6). The cost
-- is that a log line does not say *whose* refresh failed; the benefit is that it says what went
-- wrong, which is the thing that was missing. An `error` code comes from MAL, so it is interpolated
-- as a value with `%` rather than concatenated into the message.
--
-- **This file replaces `20260812010000_fix_mal_refresh_ambiguous_column.sql`, not the original
-- `20260807000002_mal_accounts.sql`, and that distinction nearly cost a production outage.** A
-- `RETURNS TABLE` column is a PL/pgSQL variable inside the body, so the unqualified
-- `access_token` references that the *original* definition used matched both a variable and a
-- `mal_accounts` column and raised `column reference "access_token" is ambiguous` (SQLSTATE 42702)
-- on **every** call — which took mal-import, mal-push and mal-monthly-sync down together, since all
-- three reach `getValidMalAccessToken` before doing any work. The `ma` alias below is that fix, and
-- every column reference goes through it. **A later `create or replace` of this function must
-- carry the alias forward**: re-deriving the body from the original migration reintroduces 42702,
-- and nothing in the test suite or in a successful deploy would say so — the first symptom is every
-- MAL feature failing at once.
--
-- The lock, the 5-minute expiry margin and the rotation write are otherwise as they were; that
-- file stays the ground truth for why the HTTP call happens inside the transaction. The
-- `revoke`/`grant` pair is re-issued at the end, following that migration's precedent — a
-- `create or replace` preserves existing privileges, so this is belt-and-braces rather than
-- load-bearing, but a function that returns raw MAL tokens is the wrong place to economise.
create or replace function public.mal_refresh_token_if_needed(p_user_id uuid, p_client_id text)
returns table(access_token text, mal_linked boolean)
language plpgsql
as $$
declare
  v_refresh_token text;
  v_expires_at timestamptz;
  v_access_token text;
  v_body text;
  v_response extensions.http_response;
  v_json jsonb;
  v_error_code text;
begin
  select ma.access_token, ma.refresh_token, ma.access_token_expires_at
  into v_access_token, v_refresh_token, v_expires_at
  from public.mal_accounts ma
  where ma.user_id = p_user_id
  for update;

  if not found then
    return query select null::text, false;
    return;
  end if;

  -- Same 5-minute margin as authRepository.ts's REFRESH_MARGIN_MS, so a token can't expire while a
  -- request built from this value is still in flight.
  if v_expires_at > now() + interval '5 minutes' then
    return query select v_access_token, true;
    return;
  end if;

  v_body := 'client_id=' || public.url_encode(p_client_id)
    || '&grant_type=refresh_token'
    || '&refresh_token=' || public.url_encode(v_refresh_token);

  select * into v_response
  from extensions.http_post(
    'https://myanimelist.net/v1/oauth2/token',
    v_body,
    'application/x-www-form-urlencoded'
  );

  if v_response.status >= 400 and v_response.status < 500 then
    -- The body is read for its `error` code and nothing else. Wrapped because it is a third
    -- party's and may not be JSON at all: an HTML error page from a proxy in front of MAL would
    -- otherwise raise a cast error here and be reported as a refresh failure of unknown cause,
    -- which is survivable but tells us less than "no error code in the body" does. Either way the
    -- row survives, because v_error_code stays null and only `invalid_grant` deletes.
    begin
      v_error_code := (v_response.content::jsonb)->>'error';
    exception when others then
      v_error_code := null;
    end;

    raise log 'mal_refresh_token_if_needed: MAL refused the refresh (HTTP %, error %)',
      v_response.status, coalesce(v_error_code, '<none>');

    if v_error_code = 'invalid_grant' then
      -- The one genuinely dead case. A row that looks linked but cannot be used is worse than no
      -- row, so the link goes and the user re-links from the client.
      delete from public.mal_accounts ma where ma.user_id = p_user_id;
      return query select null::text, false;
      return;
    end if;

    -- Everything else at 4xx: `invalid_client` (the client id is wrong or was rotated),
    -- `invalid_request` (the body is malformed), an unrecognised code, or no code at all. The
    -- stored link is not known to be broken, so it stays, and the caller sees a failed refresh.
    raise exception 'MAL token refresh refused (HTTP %, error %)',
      v_response.status, coalesce(v_error_code, '<none>');
  end if;

  if v_response.status < 200 or v_response.status >= 300 then
    -- Transient (5xx / network-shaped) failure — same "don't log anyone out over this" rule as the
    -- client-side refresh had. Surface as a failure to the caller without touching the stored row.
    raise exception 'MAL token refresh failed (HTTP %)', v_response.status;
  end if;

  v_json := v_response.content::jsonb;

  update public.mal_accounts ma
  set access_token = v_json->>'access_token',
      refresh_token = v_json->>'refresh_token',
      access_token_expires_at = now() + make_interval(secs => (v_json->>'expires_in')::numeric)
  where ma.user_id = p_user_id
  returning ma.access_token into v_access_token;

  return query select v_access_token, true;
end;
$$;

revoke execute on function public.mal_refresh_token_if_needed(uuid, text) from public, anon, authenticated;
grant execute on function public.mal_refresh_token_if_needed(uuid, text) to service_role;
