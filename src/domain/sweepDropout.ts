// Whether this account's MyAnimeList link has STOPPED WORKING, as against never having had one.
//
// plan 76 step 1 / prd/62-the-sweep-that-forgets-you.md, signed off 2026-12-16 on q1 (a), q2 A,
// q3 both, q4 persist, q5 no, q6 no, q7 accepted.
//
// ⚠️ **The name says "sweep dropout" and not "MAL link lost", and that is deliberate.** This file
// was first written as `malLinkLoss.ts` with a `malLinkLost` predicate, next door to
// `__tests__/malLinkLost.test.ts` — plan 52 step 5's test of a DIFFERENT thing: what the three MAL
// actions do when one of them is pressed and the link turns out to be gone. Two filenames one
// letter apart, over two halves of one subject, is the near-synonym defect `prd/86` exists to
// describe (`last_sync_at` beside `last_swept_at`), and it was renamed rather than shipped. **The
// two are genuinely different and the split is worth holding onto:** that file is the *pressed*
// path, where the user has just done something and gets a Snackbar; this is the *standing* state,
// where nobody pressed anything and the sweep has been skipping them. Grep `MAL_LINK_LOST_MESSAGE`
// to find both.
//
// **The defect this exists for.** `mal_refresh_token_if_needed` deletes the whole `mal_accounts`
// row when MAL refuses a refresh token (`20260807000002_mal_accounts.sql`'s 400/401 branch), and
// the monthly sweep draws its cron work list from that table — so the account stops being swept
// for new seasons with nothing said anywhere. MAL's refresh tokens last one month, so any account
// away for a month arrives in this state; it is routine, not exotic. The delete itself is correct
// and is not what this plan changes: a *transient* refresh failure raises instead of deleting, so
// there is no over-deletion bug underneath.
//
// **Why a sentence was not the whole fix, which is the only interesting thing here.** A guest, and
// an email/password account that never linked MAL, are ALSO absent from `mal_accounts` and ALSO
// not swept — correctly (`app/(tabs)/index.tsx`: "Neither a guest nor an account with no MAL
// linked ever has a MAL list to import"). The work list is a *link* list doing duty as an
// *eligibility* list, and from inside it the two populations are identical. So anything that says
// "we stopped checking for your new seasons" has to be shown to the first and withheld from the
// second, and supplying that distinction is this module's whole job.
//
// **The distinguishing fact already existed, which is why this needs no column and no new write.**
// `user_library_meta.initial_import_completed_at` is stamped from exactly one screen
// (`app/onboarding/import.tsx`, the only two callers of `markInitialImportComplete`), only a
// MAL-linked account is ever routed to that screen, and the row cascades from `auth.users` rather
// than from `mal_accounts` — so the stamp survives the delete. "No `mal_accounts` row **and** a
// stamp" therefore already means "this account once had a working MAL link and no longer does".

/**
 * Has this account's MAL link been lost?
 *
 * Both inputs are the app's own reads, tri-state and unchanged: `malLinked` is
 * `useMalLinkStatus()`, which reads the column-restricted `mal_link_status` view, and
 * `hasCompletedInitialImport` is `useHasCompletedInitialImport()`, which answers whether
 * `initial_import_completed_at` is non-null. **`null` means "not known yet" on both** — a session
 * still resolving, a row still in flight, or a read that failed — and it is never "no". Taking the
 * hooks' own shapes rather than two plain booleans is what keeps the unknown states (rows 3 and
 * 6-9 below) a decision made here, tested, instead of a `?? false` at a call site.
 *
 * **Nine rows, all derived from `prd/62`'s success criteria before any of this was written.** Rows
 * 1, 2, 4 and 5 are the PRD's own four-row table; the other five are criterion 7 — zero behaviour
 * change for an account in any other state — and they are rows rather than a guard clause because
 * a flash of this notice on a cold start reaches every guest in the app.
 *
 * | # | `malLinked` | `hasCompletedInitialImport` | Result | Why |
 * |---|---|---|---|---|
 * | 1 | `true`  | `true`  | no notice | criterion 3 — the link is live |
 * | 2 | `true`  | `false` | no notice | mid-first-import; the Library's own gate handles it |
 * | 3 | `true`  | `null`  | no notice | stamp unknown, and the link is there regardless |
 * | 4 | `false` | `true`  | **notice** | criterion 1 — once linked, no longer linked |
 * | 5 | `false` | `false` | no notice | a guest, or an account that never linked — criterion 2 |
 * | 6 | `false` | `null`  | no notice | the stamp is the ONLY thing separating row 4 from row 5 |
 * | 7 | `null`  | `true`  | no notice | link status unknown |
 * | 8 | `null`  | `false` | no notice | link status unknown |
 * | 9 | `null`  | `null`  | no notice | cold start, nothing known |
 *
 * Row 6 is the one worth reading twice. With the link absent and the stamp not yet back, the two
 * populations criterion 2 separates are indistinguishable — so answering "notice" there would tell
 * every guest their MyAnimeList link had stopped working for as long as the meta row took to
 * arrive. Silence while unknown is the fail-safe direction, and the cost of it is that a genuinely
 * dropped account waits one round trip to be told.
 *
 * ⚠️ **This inference is falsified the day a deliberate unlink exists, and it does not exist
 * today.** A grep of `src/`, `app/` and `supabase/` for `unlink` finds one comment and no code:
 * the only three ways the `mal_accounts` row leaves are MAL refusing a refresh token, account
 * deletion (`delete-account` removes `user_library_meta` and `mal_accounts` together, so neither
 * record survives and no notice can fire for a user who no longer exists), and hand-run SQL.
 * **A user who unlinked on purpose would satisfy row 4 and be told their link "stopped working".**
 * So whoever adds an "Unlink MyAnimeList" action has to come back here and replace the inference
 * with a stored fact — `prd/62`'s option B, a `mal_link_lost_at` written at the delete — rather
 * than widen this predicate. This comment is criterion 6, and it is the reason q2 took the
 * cheaper option with its eyes open.
 */
export function droppedFromSweep(input: {
  /** `useMalLinkStatus()` — is there a `mal_accounts` row for this account? `null` = not known. */
  malLinked: boolean | null;
  /** `useHasCompletedInitialImport()` — is `initial_import_completed_at` non-null? `null` = not
   *  known. */
  hasCompletedInitialImport: boolean | null;
}): boolean {
  return input.malLinked === false && input.hasCompletedInitialImport === true;
}

/**
 * What the notice says underneath its title, on both surfaces q3 picked.
 *
 * **The title is `MAL_LINK_LOST_MESSAGE`, reused rather than reworded** — criterion 4 says no
 * sentence a user already sees changes, and that constant is already the app's answer to this
 * exact fact on three other surfaces (the sweep button, the push, the new-shows screen). A fourth
 * wording for one fact is how two screens start disagreeing about what happened.
 *
 * This second line is new because the persistent notice has something the Snackbar never did: a
 * consequence to report. The Snackbar appears *because* the user just pressed something that
 * failed, so "it stopped working" is the whole of the news. The banner appears to someone who
 * pressed nothing, and what they need to know is what has been happening while they were away.
 *
 * **It does not name the user.** There is no `mal_username` to read — plan 31 step 4 stopped
 * requesting the field and writes it `null` — and re-requesting it to personalise this sentence
 * would be exactly the new category of MAL-obtained user data that guardrail #6 reserves to the
 * user. It also does not say *when* the link died: option A derives the fact and cannot know the
 * date, which is the trade q2 accepted.
 */
export const SWEEP_DROPOUT_DETAIL =
  "New seasons aren't being checked for while it's disconnected. Link again to start the monthly check.";
