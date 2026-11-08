# MyAnimeList API License & Developer Agreement — primary-source reading

- **Source:** https://myanimelist.net/static/apiagreement.html
- **Read:** 2026-11-08
- **Source's own last-modified date:** "Last Modified: August 8, 2019" (stated on the page, line 3).
  This **confirms** `prd/7-how-far-and-why.md:179`.
- **Numbering:** the page numbers sections **1–19**, with lettered subsections `(a)`, `(b)`, … and
  roman sub-subsections `(i)`–`(xiv)` under §3(a). **Every number this repo cites exists and is the
  clause the repo thinks it is** — §2(b), §3(a)(ii), §3(a)(vii), §3(a)(xi), §3(a)(xiii), §3(e),
  §4(f). No renumbering correction is needed. Where a verdict below is not `Confirms`, it is the
  clause's *content*, not its number, that differs from the repo's gloss.
- Quotes are verbatim from the page. The agreement's own line-break hyphenation
  ("non- transferable", "industry- standard") is normalised in quotes; no words are changed.

---

## 1. The public share link — §3(a)(ii), §2(b), §4(f)

**§3(a)(ii)** — the list of things you may not do, in full: "rent, lease, lend, sell, license,
sublicense, assign, distribute, publish, transfer, or otherwise make available **the API**".

The object of every verb is **the API**, which §1(a) defines as "the MAL application programming
interface and any API Documentation or other API materials". It is *not* MyAnimeList Content, which
§1(f) defines separately as "MyAnimeList end user information and posts, anime related information,
manga related information and any other data and information made available to you through the API
… and any copies or derivative works thereof". Publishing a page of titles and poster art does not
publish, sublicense or transfer the API.

**§2(b)** — "You hereby grant Company and the Company accepts a revocable, non-exclusive,
non-transferable, non-sublicensable, royalty free license to access, index, and cache by any means,
including web spiders and/or crawlers, **any webpage on which you display MyAnimeList Content**."

The agreement plainly contemplates that a licensee will have public webpages displaying MAL
Content, and asks only for a crawl licence over them.

**§4(f)** — bars making "**any user personal information obtained through the API**" available to
third parties (full quote in §2 below). A page carrying anime titles, poster art and a nickname the
sharer typed carries no MAL user personal information.

**Consequence for this app:** nothing in §3(a)(ii), §2(b) or §4(f) forbids a public, unauthenticated
page of this kind. Two *other* clauses bear on it and `SPECS.md` §9 does not cite either:

- **§3(c)** imposes a confidentiality duty: "you will keep MyAnimeList Content (including, where
  applicable, personal information) confidential and secure from unauthorized access by using
  industry-standard organizational and technical safeguards for such data." A public page is in
  tension with "confidential" on its face. The defence is that the owner authorises the disclosure
  of their own derived view and no MAL end-user information is on it — but §3(c), not §3(a)(ii), is
  the clause a reviewer would raise, and it is unaddressed.
- **§3(a)(xii)** bars "delete, translate, edit, modify or otherwise alter in any way any
  MyAnimeList Content or any other data communicated from the API without the Company's express
  written authorization." The share page shows a *derived* status and the English-title rule's
  choice of title. Read literally this clause reaches that, and it reaches the app's grouping and
  status derivation generally.

**Verdict on the repo's reading: Confirms.** `SPECS.md` §9's three-part summary — "§3(a)(ii)
restricts the *API*, not MyAnimeList Content; §2(b) anticipates public pages; §4(f) is about
people" — is accurate to the text, clause for clause. **To add:** §9 should also note §3(c)'s
confidentiality duty and §3(a)(xii)'s alteration bar as the clauses that actually press on this
feature, rather than resting only on the three that clear it.

---

## 2. §4(f) — third parties, and the qualifier

**§4(f)**, first two sentences verbatim:

> "You agree that Your Applications will not collect or be enabled to collect or otherwise obtain
> any personal information of users **not obtained directly through the API** and you agree that you
> will not sell, transfer or otherwise make available to any third parties any user personal
> information **obtained through the API** without the Company's express written authorization. You
> agree not to store, archive or otherwise retain user credentials such as user ID and password
> information, if any."

The qualifier the repo relies on is exact: the third-party bar reaches "any user personal
information **obtained through the API**". A reason code typed into this app and a season count
ticked in this app were not obtained through the API, and are outside that bar. An imported
`list_status.num_episodes_watched` was, and is inside it.

**Verdict: Confirms** — the standing lesson and `prd/7-how-far-and-why.md`'s reading of the
qualifier are correct, and the quote the PRD uses is accurate.

**But the repo quotes only the second half of the sentence, and the first half cuts the other way.**
§4(f) *also* says Your Applications "will not collect or be enabled to collect or otherwise obtain
any personal information of users not obtained directly through the API". Read literally, that bars
collecting user personal information *by any other means* — which is what an email/password sign-up
does, and arguably what a user-typed drop reason does. The two halves together read as: get personal
information only from the API, and don't pass on what you got. The repo's position (user-typed data
is freely usable because §4(f) only bars API-obtained data) relies on the second half while the
first half points the opposite way. This is the single most load-bearing omission in the project's
existing §4(f) argument.

The third sentence — "not to store, archive or otherwise retain user credentials such as user ID and
password information" — is also not cited anywhere in the repo. See §10 item 3.

---

## 3. §3(e) — retention

**§3(e)** verbatim:

> "You agree that, if any MyAnimeList Content is deleted or is otherwise suspended, withheld,
> modified or removed from the Company Offering, you will make all reasonable efforts to delete or
> modify such MyAnimeList Content (as applicable) as soon as reasonably possible, and in any case
> **within 24 hours after a request to do so by us or by a MyAnimeList end user** with regard to his
> or her content or other information, unless otherwise prohibited by applicable law or regulation,
> and with the express written permission of the Company."

What must be deleted: MyAnimeList Content that has been deleted, suspended, withheld, modified or
removed from the Company Offering. Within what window: "as soon as reasonably possible", and in any
case within **24 hours after a request** from MAL or from the end user about their own content. The
only stated exemption is "unless otherwise prohibited by applicable law or regulation" (the trailing
"and with the express written permission of the Company" is ambiguous on its face and reads as a
drafting artefact).

**Verdict: Qualifies.** §3(e) is a **24-hour takedown duty triggered by a request**, not a 24-hour
cap on how long data may be retained. Any repo wording that describes §3(e) as a retention limit —
a ceiling on how long we may hold MAL data — is wrong about the mechanism.

**The Groq argument survives, and is stronger than the repo states.** Two points:

- The duty is to be *able to delete within 24 hours of a request*. A provider that holds inputs for
  30 days makes that impossible for anything sent to it, so Zero Data Retention is what makes the
  duty dischargeable. That reasoning holds.
- **§1(f) defines MyAnimeList Content to include "any copies or derivative works thereof."** A title
  string read out of our own Postgres is still a copy of MyAnimeList Content. So the framing in
  `CLAUDE.md`'s `GROQ_API_KEY` paragraph — that "our own Postgres sits between them" is what squares
  the call with §3(e) — is **not** what does the work: interposing our database does not strip the
  data of its character as MyAnimeList Content. ZDR does the work, on its own. Correct the framing
  but keep the conclusion.

---

## 4. §3(a)(vii)

**§3(a)(vii)** verbatim, in full: you may not

> "combine or integrate the API with any software, applications, technology, services, or materials
> not expressly authorized by Company in writing".

**Verdict: Qualifies.** The clause is about combining **the API** with unauthorised software or
services. It is not a data-handling clause and says nothing about API *responses*. Two consequences:

- Read literally, §3(a)(vii) is far broader than the taste-profile use the repo cites it for — it
  would equally reach combining the API with Supabase, Expo, Render or any other component, none of
  which is "expressly authorized by Company in writing". A clause that broad is not a usable
  discriminator between Groq and Postgres.
- The clauses that actually bar handing MAL API responses to an LLM provider are **§4(f)** (don't
  make API-obtained user personal information available to third parties) and **§3(c)** ("keep
  MyAnimeList Content … confidential and secure from unauthorized access"; plus its server-side
  processing bar, §10 item 1). The conservative conclusion in the taste-profile PRD — no MAL API
  response reaches the model — is right, and `__tests__/tasteProfileFunction.test.ts` is worth
  keeping. **Change the citation**: cite §3(c) and §4(f), not §3(a)(vii).

---

## 5. Writing back to MAL — the push

**§6** verbatim: "You acknowledge and agree that **no license fees or other payments will be due**
under this Agreement in exchange for the rights granted under this Agreement. … Notwithstanding the
foregoing, we reserve the right to start charging for access to and use of the API at any time after
providing notice."

**§2(a)** grants "a limited, revocable, non-exclusive, non-transferable, non-sublicensable license
… to use the API solely for your internal business purposes in developing Your Applications that
will communicate and interoperate with aspects of the Company Offering."

There is **no clause anywhere in the agreement that distinguishes read from write**, no clause
imposing a fee or extra permission for writes, and **no clause expressly limiting writes to the
authenticated user's own list**. That limit comes from OAuth and the endpoint design (§3(d): "Your
Applications will use the OAuth framework provided or designated by the Company … for all new user
registration and user login functionality through the API"), not from a licence term.

**Verdict: Confirms**, with one clause the repo should add. `SPECS.md` §8's claim — "no fee, no
read/write distinction in the license, OAuth + Client ID already satisfy its requirements" — is
accurate.

**The clause that does bear on writes, uncited in the repo, is §3(a)(xii):** you may not "delete,
translate, edit, modify or otherwise alter in any way any MyAnimeList Content or any other data
communicated from the API without the Company's express written authorization." A user's list
status is "MyAnimeList end user information" under §1(f), and the push modifies it. The defence is
that §3(a) opens "Except as expressly authorized under this Agreement", and the API documentation
(part of "API" under §1(a)) expressly provides `PUT /anime/{anime_id}/my_list_status` — so using a
documented write endpoint as intended is authorised. That argument is sound but it is an argument,
and §8 currently does not make it. The push's existing design choices (one field, the user's own
list, nothing else touched) are what keep it inside it.

---

## 6. Commercial use

**§3(a)(xiv)** — you may not "generate, charge or earn any fees, profits, revenues or other funds
or amounts through **Your Commercial Applications** without the express authorization of the Company
in writing from Customer Support Form".

**§1(h)** defines "Your Commercial Applications" as applications "that are for profit, revenue
generating or otherwise commercial in nature", with examples including "subscription or single-pay
use model applications, advertising company applications, applications enabling paid consultation,
pay-to-download apps, applications with tiered user experiences based on financial transactions,
cryptocurrency model applications, data analysis applications for commercial use, articles published
in paid periodicals, **Crowdfunding and soliciting donations via quotas (e.g. monthly donations)**."

**§1(i)** defines "Your Non-Commercial Applications" as those "not for profit, revenue generating or
otherwise commercial in nature, such as applications that are personal, educational, open source or
communal", with examples including "free apps, free web services, … **applications accepting
donations without any quotas**. Notwithstanding the foregoing, 'Your Non-Commercial Applications'
**may include some pay per click or pay per view advertising** or other similar advertising so long
as the advertising (i) does not disrupt the user experience and (ii) is in compliance with all
applicable law and the terms and conditions of this Agreement."

**Verdict: Qualifies.** §3(a)(xiv) is the right clause and written permission really is required for
a commercial application. But `CLAUDE.md`'s line — "No ads, fees, subscriptions, or donations.
Adding **any** of these reclassifies it as commercial and would require MAL's written permission" —
is not what the definitions say for two of the four:

- **Non-quota donations** are an express example of a *Non-Commercial* Application (§1(i)).
  Donations *via quotas* (e.g. monthly) are commercial (§1(h)).
- **Some pay-per-click / pay-per-view advertising is expressly permitted** in a Non-Commercial
  Application, subject to the two conditions in §1(i) — and §4(h) then sets content rules for it.
  Adding ads is, separately, an example of a "major upgrade" requiring **notice** under §4(b), not
  written permission.

Fees and subscriptions are commercial, so the guardrail is right about those. The app's stricter
stance is a free choice (and a defensible one given §4(b)), but the guardrail should not present it
as what the licence compels, because that misstates the test a future decision would be measured
against.

---

## 7. Attribution and branding

**§3(a)(xiii)** — you may not "use any Company Marks **except to attribute** MyAnimeList and the
Company Offering as the source of MyAnimeList Content (for example, by stating 'authorized by
MyAnimeList' in Your Applications) or as otherwise expressly authorized by the Company in writing".

**§3(a)(xi)** — you may not "develop or modify an application, website or other service to appear as
though it is a Company Offering or which could reasonably cause consumer confusion as to whether or
not such application, website or other service is a Company Offering".

**§3(a)(ix)** — you may not "use the API in any of Your Applications to imitate or attempt to
impersonate the user experience of the Company Offering".

**§17** — "Except as expressly provided above, you may not include Company Marks in or as part of
Your Applications, your business name, any of your logos or any of your service or product names.
Additionally, you may not create any derivative works of the Company Marks or use the Company Marks
in a manner that creates or reasonably implies an inaccurate sense of endorsement, sponsorship, or
association with the Company."

**Verdict: Qualifies.** The branding half of guardrail #4 is exactly right and is grounded in
§3(a)(ix), §3(a)(xi) and §17. The attribution half is not a mandated obligation: **no clause in the
agreement requires attribution.** §3(a)(xiii) is a *restriction on Company Marks* that carves out
attribution as the one permitted use. No wording is mandated. MAL's own parenthetical example is
"authorized by MyAnimeList" — which this app should **not** adopt, because §17 bars use that
"reasonably implies an inaccurate sense of endorsement", and nothing about this app is authorized by
MAL in that sense. "Data from MyAnimeList" is the safer line and should stay. Guardrail #4 should
say attribution is permitted-and-prudent rather than required.

---

## 8. Rate limiting, caching and server load

There is **no numeric rate limit anywhere in the agreement**, and **no caching requirement** of any
kind. The nearest clauses:

- **§6** — "We also reserve the right to limit or restrict the amount of data usage associated with
  the API … at any time. You agree that you will not attempt to exceed or circumvent any such
  limitations or restrictions … and you agree Your Applications **will not place any unreasonable
  burden on our servers**."
- **§4(b)** — lists "applications that could significantly increase the burden on our servers" as an
  example of a "major upgrade" that must be notified to MAL.
- **§4(i)** — "You agree that you and Your Applications will not engage in any data scraping, web
  scraping, web harvesting, or other data extraction methods intended to extract data from the
  Company Offering or MyAnimeList Content. You agree that you and Your Applications will only obtain
  MyAnimeList Content **directly through the API** as intended and authorized by the Company."

**Verdict: Qualifies.** Guardrail #3 is two different things stacked in one bullet, and the repo
treats both as mandated:

- "**API only — never scrape**" is a **hard licence term**, §4(i). Non-negotiable is correct. §4(i)
  also forecloses the "ask instead" route explicitly: "If you wish to obtain information … not
  available through the then current API, you must request such information from the Company".
- The **30-day `api_cache` TTL, the `fields` param, the monthly sync cadence and "never hammer
  endpoints in tight loops" are self-imposed**. No clause requires them. They are how the app
  discharges §6's "unreasonable burden" standard — which is a real obligation with no number
  attached, so a self-imposed number is the right response. Guardrail #3 should say so, because a
  future change that needs to trade cache TTL against freshness is weighing a courtesy against a
  standard, not breaking a rule.

Also relevant to the guardrail's new carve-out: the agreement supports it. §1(a) defines "API" to
include "any API Documentation or other API materials made available by Company via email, **on its
website** or through any MyAnimeList applications", and §1(b) defines API Documentation as
documentation "described on the Company's website". Reading the agreement and the developer
reference is reading API materials, not extracting MyAnimeList Content, so §4(i) does not reach it.

---

## 9. Termination, no warranty, revocability

- **§12** — "Although we may immediately terminate or suspend this Agreement, any rights granted
  herein, and/or your licenses under this Agreement, **in our sole discretion at any time and for
  any reason**, by providing notice to you or revoking access to the API, absent an emergency or
  other urgent circumstances we will endeavor to provide you with reasonable notice prior to
  revoking any access to the API and the reason for revoking access. This Agreement will terminate
  **immediately and automatically without any notice if you violate any of the terms**."
- **§2(a)** — the licence is "limited, revocable", and "Your Client ID may be revoked at any time by
  us."
- **§5** — "This Agreement **does not entitle you to any support** for the API. You acknowledge that
  we may update or modify the API from time to time and at our sole discretion … Updates may
  adversely affect how Your Applications communicate with the Company Offering."
- **§9** — "THE API IS PROVIDED 'AS IS' AND COMPANY SPECIFICALLY DISCLAIMS ALL WARRANTIES".
- **§14** — MAL may modify the agreement itself "in our sole discretion", with notification "through
  notifications or posts on our website and/or direct email communication".

**Verdict: Confirms.** Guardrail #5's premise — unsupported, can change or be revoked at any time —
is §5 + §9 + §12 + §2(a), accurately. Two details worth having: notice before revocation is an
"endeavor", not a promise, and is excused in an emergency; and a violation terminates the agreement
**automatically with no notice at all**, which is why the guardrails matter more than their
individual severity suggests.

---

## 10. Obligations the repo appears not to know about

Ranked by risk to this app.

**1. §3(c) — server-side storage of MAL user data is prohibited. This conflicts with the app's core
architecture.** Verbatim:

> "You may not maintain, store or process any MyAnimeList Content that consists of **personal
> information of MyAnimeList users or content generated by such users**, such as forum posts, **on
> the server-side of Your Applications**, but Your Applications may, only for the period of time
> reasonably necessary for the proper functioning of Your Applications and subject to your
> compliance with all other provisions of this Agreement, store such information and content **on
> the client-side** of Your Applications."

The Phase 12 architecture — the imported MAL list written into Supabase Postgres as the source of
truth — is server-side storage of content generated by a MAL user (their statuses), obtained through
the API.

> **Two corrections to this section, 2026-11-08**, made while writing `prd/15-server-side-storage.md`
> by reading the migrations instead of reasoning from the clause. **(1) The import stores no episode
> progress.** This section originally said it did. `mal-import` requests
> `list_status,num_episodes,media_type` and types the DTO as `{ status: string }`, reading only
> `list_status.status`; no column in `series_entries` holds a watched-episode count, and `watch_state`
> is a three-value enum. Overstating our own exposure is as bad as understating it.
> **(2) `mal_user_id` and `mal_username` live in `auth.users.user_metadata`** and this section missed
> them — `mal-oauth-callback` wrote both on every MAL sign-in or link, and `src/account/displayName.ts`
> read the username for the sidebar greeting. A MAL username is personal information of a MAL user by
> any reading, so it belongs in the inventory below rather than being absent from it.
> **The username half was then removed, the same day** (plan 31 step 4): the function no longer asks
> MAL for the `name` field, writes `mal_username: null` on every sign-in and link so that the
> accounts which already had one lose it without a migration, and the greeting falls back to
> "Welcome back". It is the only thing in the whole inventory that the app could simply stop
> keeping — `mal_user_id` resolves which Supabase account a MAL identity belongs to, the tokens run
> the monthly sync, and the import seed is the library itself. So read this paragraph as the record
> of what was found, and the inventory below as one line shorter than it was when it was written.
> **What the PRD concluded:** the exposure is **three things** — the MAL identity fields (in both
> places), the MAL tokens, and the one-time import seed. Everything the user marks in the app
> afterwards is content generated *here*, not obtained through the API. The project took the **broad**
> reading of "personal information of MyAnimeList users" (it reaches our own signed-in user) and
> responds by disclosure under §4(b) rather than by argument; `CLAUDE.md` guardrail #6 is the standing
> form of that decision. §1(f)'s "any copies or derivative works thereof"
means moving it into our schema does not change its character. The same clause makes the Phase 8
move of MAL tokens from the device into `mal_accounts` the *disfavoured* direction under this
agreement, which is the opposite of how the repo reasons about it — §3(c) expressly prefers
client-side storage for this class of data. `api_cache` is unaffected: anime information is not
personal information of a MAL user.

This is not resolvable by a wording change and it is the most serious finding here. Arguments that
may mitigate it (the data is the signed-in user's own, they authorised the sync, the app is personal
and non-commercial, the practical purpose of §3(c) is to stop developers warehousing other people's
MAL data) are worth making, but they are arguments, and the repo currently does not know the clause
exists. **It should be a named, acknowledged risk in `CLAUDE.md`'s guardrails rather than an unknown
one.** Note also §3(c)'s companion sentence, "you will not make available to a third party, any
token, key, password or other login credentials to the API" — MAL tokens held in Supabase are held
by a service provider, which is the ordinary reading of a processor rather than a "third party", but
it is adjacent.

**2. §4(b) — you must notify MAL on release, and on every major upgrade, and allow review.**

> "upon the release of any of Your Applications or at such time as you otherwise make any of Your
> Applications available to users, you will notify us and, at our option, allow us to review such
> applications to evaluate compliance with this Agreement. Further, you agree that, upon the release
> or implementation of any **major upgrades or substantially new functionality** … you will notify us
> of such upgrades or new functionality".

Examples it gives of major upgrades: "upgrades or new functionality that result in previously
non-commercial applications becoming commercial applications, **substantially different content
available to users**, applications that could significantly increase the burden on our servers or
the addition of ads." If MAL reviews and does not approve, "you will not further use such
application(s) … without subsequently obtaining the Company's express written authorization." A
public web deploy and a public share link are both plausibly "substantially different content
available to users". There is no notification step anywhere in `build_plan.md` or the guardrails.
Notices go via the Customer Support Form (§19(b)).

**3. §4(f), third sentence — "You agree not to store, archive or otherwise retain user credentials
such as user ID and password information, if any."** Uncited in the repo. Its clear target is MAL
credentials, which the app never sees (OAuth), and `CLAUDE.md` guardrail #2 already says so. The
open question is whether it reaches the app's *own* email/password accounts and the stored MAL
refresh tokens. A refresh token is not "user ID and password information" on a natural reading, and
§3(c) contemplates holding tokens at all, so the better reading is that it does not — but guardrail
#2 should state that reading rather than leave the sentence unread.

**4. §4(c) — you must monitor for abuse and provide an abuse-reporting resource.**

> "You agree to monitor the use of Your Applications for any activity that violates applicable laws
> … and promptly restrict any offending users … **You agree to provide a resource for users of Your
> Applications to report abuse of Your Applications.**"

The app has no abuse-reporting resource. This is a concrete, cheap gap — and the public share link
is precisely the surface that creates something to report. One contact line on the share page and in
the app would discharge it.

**5. §4(g) — "You agree, upon our request, to provide us with a copy of all data collected by you
through Your Applications and the use of the API."** Unconditional, on request.

**6. §18 — audit rights.** MAL "shall be entitled to inspect and audit any records or activity
related to your access to the API", "at anytime upon notice", and you must "provide access to all
MyAnimeList Content and API related material in your possession or control". It may require "a
written report, signed by an authorized representative, listing your then-current deployment of the
API and MyAnimeList Content". **Survives one year past termination.**

**7. §3(a)(xii) — the alteration bar.** Quoted in items 1 and 5 above. Read literally it reaches the
app's grouping, derived statuses, the English-title rule and the share page's reshaped payload, none
of which has "express written authorization". The sensible reading is that it targets
misrepresenting MAL's data as MAL's, not deriving a view for the user who owns it — but the repo
cites this clause nowhere, and two features lean on it being read narrowly.

**8. §4(d) and §4(f) — the privacy policy has a substantive floor.** §4(f): your privacy policy must
"be in compliance with all applicable laws and will be **no less protective of end users' privacy
rights than Company's privacy policy**" at myanimelist.net/about/privacy_policy, and must be
displayed and consented to "before download, installation or sign up". The repo satisfies the
*mechanics* (`app/onboarding/privacy.tsx`, `privacy_consented_at`) and `prd/7` records that. It does
not record the **no-less-protective comparison**, which requires having read MAL's privacy policy —
a separate document, not read for this file.

**9. §4(e) — support and reputation.** "You agree that you and Your Applications will not undermine,
degrade or otherwise negatively impact MyAnimeList's reputation and brand by, for example, providing
poor customer service or mistreating or neglecting users of Your Applications." A personal app with
one user is low risk; a public share link and a public web deploy move it slightly.

**10. §2(b) vs. the share page's `noindex`.** The app grants MAL a licence to crawl "any webpage on
which you display MyAnimeList Content" (§2(b)), and `public/robots.txt` then disallows `/s/` and the
route sets `noindex`. §2(b) is a licence granted, not an obligation to admit crawlers, so this is not
a breach — but it does frustrate a right the app granted, and it is worth knowing that the
unlisted-not-secret choice sits against the grain of §2(b).

**11. Low-risk context, recorded once so it is not re-derived:** §11 caps MAL's aggregate liability
at **fifty dollars**; §15 is California law with exclusive jurisdiction in **San Diego**; §16 lets
MAL compel individual arbitration at its sole discretion, with no consolidation; §13 imposes U.S.
export-control obligations on the API; §8 assigns all Feedback sent to MAL to MAL with no
attribution or compensation; §19(e) makes the agreement personal and non-assignable without MAL's
consent; §19(b) requires keeping a current email address on file with MAL, which is also how §14
modification notices and §12 termination notices arrive.

---

## What this changes in the repo

- **`CLAUDE.md`, "Non-negotiable guardrails", guardrail #3** — split mandated from self-imposed. The
  scraping bar is §4(i) and is hard; the 30-day `api_cache` TTL, the `fields` param, the sync cadence
  and the no-tight-loops rule are self-imposed and discharge §6's "will not place any unreasonable
  burden on our servers", which carries no number. The carve-out's own justification can now cite
  §1(a)/(b) (the agreement and reference are API materials, not MyAnimeList Content).
- **`CLAUDE.md`, guardrail #4** — attribution is **permitted, not required**; no clause mandates it
  and none mandates wording. §3(a)(xiii) is a restriction on Company Marks with attribution as its
  carve-out. Keep "Data from MyAnimeList"; do not adopt MAL's own example phrase "authorized by
  MyAnimeList", which §17 cuts against. The branding half is correct as written (§3(a)(ix),
  §3(a)(xi), §17).
- **`CLAUDE.md`, the non-commercial line under the guardrails** — "No ads, fees, subscriptions, or
  donations. Adding any of these reclassifies it as commercial" is wrong for two of the four.
  §1(i) expressly allows **non-quota donations** and **some non-disruptive pay-per-click/view
  advertising** in a Non-Commercial Application; ads additionally trigger §4(b) **notice**, not
  permission. Keep the stricter project stance, but state it as a choice rather than as the
  licence's test. §3(a)(xiv) is the right clause for the commercial case.
- **`CLAUDE.md`, guardrails — a new entry is owed for §3(c)**, the server-side storage prohibition
  for MAL users' personal information and user-generated content. It bears directly on the
  Phase 12 direct-Postgres architecture and on Phase 8's server-side token custody, and it is
  currently unknown to the repo. Named risk, not silent one.
- **`CLAUDE.md`, the `GROQ_API_KEY` paragraph under "Setup / secrets"** — the sentence that "our own
  Postgres sits between them" is what squares the call with MAL §3(e) is not sound: §1(f) includes
  "any copies or derivative works thereof", so data read from our database is still MyAnimeList
  Content. ZDR is what discharges the duty, and §3(e) is a **24-hour takedown-on-request** duty, not
  a 24-hour retention cap. Same correction wherever §3(e) is described as a retention limit.
- **`CLAUDE.md`, guardrail #2** — add the reading of §4(f)'s third sentence ("not to store, archive
  or otherwise retain user credentials such as user ID and password information"): it targets MAL
  credentials, which the app never holds, and does not reach a refresh token or the app's own
  account passwords. State it rather than leave the sentence unaddressed.
- **`SPECS.md` §9 (Public share link)** — the three clauses cited all hold. Add §3(c)'s
  confidentiality duty and §3(a)(xii)'s alteration bar as the clauses that actually press on the
  feature, and §2(b)'s crawl licence as the thing the `/s/` `robots.txt` disallow sits against.
- **`SPECS.md` §8 (Push to MyAnimeList)** — "no fee, no read/write distinction in the license" is
  confirmed (§6, §2(a), and the absence of any read/write clause). Add §3(a)(xii) and the reason the
  push is inside it: `PUT /anime/{anime_id}/my_list_status` is a documented endpoint, and §3(a) opens
  "Except as expressly authorized under this Agreement".
- **`prd/7-how-far-and-why.md:179`** — "last modified 2019-08-08" is **correct**. Its §4(f) quote is
  verbatim and its qualifier reading is correct; what it omits is §4(f)'s first half ("will not
  collect … any personal information of users not obtained directly through the API"), which points
  against the broader lesson that user-typed data is unreached by §4(f).
- **`build_plan.md`** — three obligations have no step anywhere: **§4(b)** notify MAL on release and
  on major upgrades (the owed Render web deploy and the share link are both candidates for
  "substantially different content available to users"), **§4(c)** provide an abuse-reporting
  resource (the app has none), and **§4(f)**'s requirement that the privacy policy be *no less
  protective* than MAL's own — the mechanics are built, the comparison was never made.
