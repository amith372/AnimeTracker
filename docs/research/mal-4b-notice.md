# §4(b) notification to MyAnimeList — draft, not sent

- **Status:** draft. **Nothing has been sent.** Sending is the user's act, not a session's —
  outward-facing correspondence with the licensor.
- **Drafted:** 2026-11-08, plan 31 step 3 / `prd/15-server-side-storage.md`.
- **Obligation:** §4(b) of the [MAL API License & Developer
  Agreement](https://myanimelist.net/static/apiagreement.html) (last modified 2019-08-08), quoted in
  [mal-api-agreement.md](mal-api-agreement.md) under "2. §4(b)": notify MAL **on release** and on
  **"major upgrades or substantially new functionality"**, and allow review at MAL's option.
- **Channel:** the Customer Support Form, per §19(b). §19(b) also requires keeping a current email
  address on file with MAL — that address is how §12 termination and §14 modification notices
  arrive, so it is worth confirming while sending this.
- **This is a first notice, not an update.** Step 3 was blocked for a day on the belief that a prior
  notification existed; the user confirmed on 2026-11-08 that **nothing was ever sent**, which
  removed the whole "what has changed since" framing and **corrects decision 5 of
  `prd/15-server-side-storage.md`**. The app *is* registered for API access — that is where the
  Client ID came from — and the notice says so plainly rather than letting a registration stand in
  for a notification it is not.

## Before you send it

1. **Fill the four placeholders:** `<registered app name>`, `<public web URL>`, `<contact email>`
   and `<name>`. The registered name is whatever the MAL API client was registered under; the web
   URL is the Render deploy, which is **still owed** (`build_plan.md`, "What is still owed") — if it
   is not live when you send, strike that clause rather than promising a date.
2. **Do not paste the Client ID into this file.** Guardrail #1. MAL can identify the client from the
   registered name and your account; if support asks for the ID, it goes in the reply, never here.
3. ~~**One thing to decide first, because the notice touches it:**~~ **Decided 2026-11-08: build
   §4(c) first, then send.** §4(c) requires an abuse-reporting resource and the app has none in-app
   (confirmed in code the same day — no `mailto:`, no contact line, no report surface in `app/` or
   `src/`). The contact line at the end is the honest minimum for an app with one user, but it is
   not the in-app resource §4(c) describes, and the choice was to describe a real one rather than
   send without it. **Built 2026-11-09** (plan 32 step 2, `prd/16-abuse-reporting.md`), and this
   draft gained the "Reporting a problem, under §4(c)" paragraph below as a result. **One thing to
   know before sending: that paragraph describes a build whose own check had not yet been run when
   it was written** — open the Account screen, the privacy notice and a share link in a private
   window and confirm it is true, then send. It states the GitHub-account shortfall on purpose; do
   not soften it.
4. **Keep what you send and what comes back.** Date, channel, the text as sent, and any reply,
   appended to this file. Otherwise the next session is in the position this draft was written in.
5. **Three outcomes, each better than silence from our side:** MAL approves and the §3(c) exposure is
   discharged in writing; MAL replies with a condition, which is an instruction worth having; or MAL
   never replies, and the duty is discharged by having notified. §4(b)'s own remedy where MAL
   reviews and **does not** approve is that use stops absent "express written authorization" — so
   read any reply closely before continuing, and note that `prd/15`'s option D (reverting to
   client-side storage) is the fallback it would point at.

---

## The notice — paste from here down

**Subject:** Notification under §4(b) — non-commercial application "<registered app name>"

Hello,

I am writing to notify you, under §4(b) of the API License & Developer Agreement, about a
non-commercial application of mine that uses the MyAnimeList API, and to invite review at your
option. The application is registered for API access under the name `<registered app name>`.

**What it is.** A personal anime watch-progress tracker, written and used by one person — me. It
groups the seasons, movies and specials of a series together and tracks which of them I have
watched, so that a show with five seasons reads as one entry rather than five. It runs on Android,
on iOS, and as a web page at `<public web URL>`. It is **strictly non-commercial**: no ads, no fees,
no subscriptions and no donations. There is no sign-up drive, no directory of users, and no feature
by which one user can read another user's data.

**Why I am writing now.** §4(b) asks for notice on release and on substantially new functionality,
and I should have written at first release rather than now. The application has existed for some
months as a locally installed Android app; what is new, and what prompts this notice, is that it is
being published as a public web page and that it has gained an opt-in "share link" feature
(described below). Both plausibly fall under your examples of "substantially different content
available to users".

**How it uses the API.** All MyAnimeList data comes from `api.myanimelist.net/v2`. Nothing is
scraped: no page on `myanimelist.net` is fetched or parsed for data at any point. Every request
sends the `fields` parameter, responses are cached for 30 days, and the only recurring background
work is a once-monthly check for newly announced seasons of series already in my library. The
endpoints used are `users/@me/animelist` (once, to import my own list when an account is first
linked), `anime/{id}`, `anime` (search), `anime/season/{year}/{season}`, `anime/ranking`, and
`anime/{id}` with `fields=recommendations`.

**The one write path.** `PUT /anime/{anime_id}/my_list_status`, sending a single `status` field,
only for the signed-in user's own list, only when that user presses a button and confirms a dialog.
It sends three statuses (`plan_to_watch`, `watching`, `completed`) and never touches score, dates,
episode counts, tags or comments, so it cannot overwrite anything set on your site directly. There
is no other write path, and nothing is written automatically or in the background.

**The architecture, including where data is stored.** The application has a server side: a Supabase
project, meaning a Postgres database plus serverless functions. The user's library lives in that
database; the serverless functions are what make every MyAnimeList API call. The Client ID and the
OAuth access and refresh tokens are held **only** on that server and never on the device,
specifically so that a token cannot be recovered from a phone. The token rows are unreadable by any
user through the database's row-level security and are reachable only by the server's own service
role.

**§3(c), stated rather than left for you to find.** I have read §3(c) and I am aware that it bars
maintaining, storing or processing MyAnimeList Content consisting of MyAnimeList users' personal
information or user-generated content on the server side of an application, while expressly
permitting client-side storage. I take the broad reading of that clause — that it covers an
application's own signed-in user's own data, not only third parties' — and on that reading three
things in my application fall within its scope: the MyAnimeList numeric user id, the OAuth tokens
described above, and the watch statuses that a one-time import derived from `list_status.status` in
the user's own list. A fourth, the MyAnimeList username, was stored for an on-screen greeting and
has been removed. Everything else the application holds is either anime information or marks the
user makes inside the application afterwards, which is not content obtained through the API. No
episode-level progress is stored anywhere.

I am not writing to argue that the clause does not reach me. The architecture was settled before I
had read §3(c), for reasons unrelated to it, and moving the tokens off the device — which I think
was the right thing to do for their security — is the direction §3(c) disfavours. I would rather
describe the position accurately and let you judge it than find out later that you would have
objected. If you require this data to be held client-side instead, tell me and I will do that.

**Attribution.** Every screen that shows MyAnimeList data carries a "Data from MyAnimeList" line.
The application does not use your name, logo or branding as its own identity, does not imitate the
official app's interface, and does not claim or imply any endorsement, authorization or affiliation.

**The share link.** An account holder can publish one revocable link to their own library. The page
it opens shows anime titles exactly as the API gives them, plus a status for each series that my own
code derives from my own records — no MyAnimeList username, no user id, no email address, and
nothing obtained from the API about any user. It asks the viewer for nothing: no login, no tracking,
no record of who looked. Revoking the link kills that URL permanently.

**Reporting a problem, under §4(c).** The application now carries a reporting route. An email
address for reports and complaints appears on its Account screen and in its privacy notice, both of
which require a signed-in account. The one page that does **not** require an account — the share
page described above — instead links to the application's public source repository, because I was
not willing to publish a personal address on a page anyone can open. I record the shortfall rather
than leave you to find it: filing a report through the repository needs a GitHub account, so a
reader who has neither an account with me nor one with GitHub has no direct route. If you consider
that insufficient under §4(c), tell me and I will add one.

**Review.** Please treat this as an invitation to review the application under §4(b). I will answer
any question about it, give you access, or change anything that is out of compliance. I can be
reached at `<contact email>`, which is also the address for any report or complaint about the
application.

Thank you for making the API available.

`<name>`
