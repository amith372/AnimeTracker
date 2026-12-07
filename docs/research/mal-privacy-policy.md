# MyAnimeList's privacy policy — primary-source reading, and the §4(f) no-less-protective comparison

- **Source:** https://myanimelist.net/about/privacy_policy
- **Read:** 2026-11-08
- **Source's own stated date:** `LAST UPDATED: October 16, 2026` (verbatim, at the top of the page).
  No separate effective date appears. The page's own PDF link is named
  `Privacy_Policy-MyAnimeList_20261016.pdf`, which agrees. Footer, verbatim:
  "MyAnimeList.net is a property of MyAnimeList Co., Ltd. ©2026 All Rights Reserved."
- **Numbering:** the policy numbers its sections **1–15**, with named subsections under §§3, 5 and 7.
  Every section number cited below is the policy's own.

**Why this page was fetched at all.** `CLAUDE.md` guardrail #3 bars fetching `myanimelist.net`
pages — for *data*. This page is an **obligations document**: §4(f) of the API agreement makes our
own privacy notice's adequacy turn on its contents, so reading it is how the guardrail gets
enforced rather than a breach of it, exactly as the guardrail's own carve-out says. **Nothing from
this page is parsed into the app**, reaches a screen, a cache or Postgres. This file is the whole of
what the reading produced.

**How it was read, and the one limitation to know about.** Two fetches of this single URL (offsets 0
and 39,947) between them cover the full 61,134 characters; no other URL on `myanimelist.net` was
requested, and the PDF was not fetched. The fetch tool classed the source as non-preapproved and
capped verbatim quotation at **125 characters**, so quotes below are short and the remainder is
close paraphrase of a direct read. A model-written summary of the tail that the first fetch returned
was **discarded**, not used: §§8–15 below come from the second fetch's direct read of the page.
Where this reading did not capture a section's wording, it says so instead of inferring.

**The clause this file exists to answer.** Cited from
[`mal-api-agreement.md`](mal-api-agreement.md) (finding 8), not re-fetched: §4(f) requires our
privacy policy "be in compliance with all applicable laws and will be **no less protective of end
users' privacy rights than Company's privacy policy**" at this URL, and be displayed and consented
to "before download, installation or sign up". That reading recorded that the repo satisfied the
*mechanics* and had never made the **comparison**. This is the comparison.

---

## 1. What the policy says

### §1 Scope

The heading is confirmed. **This reading did not capture its wording**, so nothing is claimed about
what it does or does not bring in scope.

### §2 What information the Sites collect

Three sources, per the section's own structure. **Provided by the user:** contact details, account
login, community posts, profile details, search queries, payment identifiers (a PayPal payer ID, a
Stripe customer ID), and correspondence. **Collected automatically:** cookies and web beacons, IP
address, geolocation and time zone, device and browser details, the pages visited before and after,
email click-through and video-viewing data, community activity, and server logs. **From third
parties:** "We may access information about you from third-party sources and platforms", naming
Apple and Google among them, plus social networks, ad firms and partners.

### §3 How we use the information that we collect

Named subsections: **Advertising; Email Communications; Request Fulfillment; User Accounts;
Statistical Analysis; Support, Personalization and Security; Enforcement; Duration of Storage.** The
list of purposes is permissive and expressly includes advertising and statistical analysis. On
retention, *Duration of Storage* commits only to not keeping personal information "any longer than
reasonably necessary."

### §4 Information disclosures

Disclosure to **service providers, strategic partners and affiliates**; **aggregated data may be
sold** to third parties; disclosure for legal process, for safety, for violations of the Terms of
Use, and in a **sale or merger**. This is also the section that mentions API developers — see
finding A below.

### §5 Your choices, cookies and other tracking technologies and "do not track" signals

Subsections: **Deactivating your account; Cookies and other tracking technologies; "Do not track"
signals; Third Party Online Advertising.** A user may deactivate an account or delete content, but
MAL **may deny a deletion request** and keep copies for compliance; a deactivated profile is
disabled while **public comments remain**. Cookies may be rejected in browser settings, and a
separate Cookie Policy is linked. On DNT the page states it does "not currently respond to DNT
signals." Third-party advertisers may collect data via cookies and web beacons, and MAL states it
has **no control** over that data.

### §6 Access

A user may update their information by emailing `legal@mail.myanimelist.net`.

### §7 California Residents

Subsections read: *Information We Collect; Use of Personal Information; Disclosures of Personal
Information; Your Rights Under the CCPA* (access; correction and deletion, with listed exceptions;
how to exercise them; opt-out and opt-in), *Non-Discrimination*, and *Other California Privacy
Rights*. Key contents: a **retention table** — most account data kept while the account exists,
posted content kept **indefinitely** unless deleted (and some deleted postings may remain for the
community in unlinked form), deidentified or aggregate data kept **indefinitely**. Identifiers were
disclosed to or collected by third-party advertisers in the past 12 months, which **may count as a
"sale" or "sharing"** under the CCPA. Verifiable requests are answered within 45 days (the page says
it will "endeavor" to). Non-discrimination for exercising CCPA rights, with CCPA-permitted financial
incentives requiring prior opt-in. A 12-month wait before re-requesting authorization after an
opt-out. Shine the Light requests by email with the subject line "Your California Privacy Rights".
A parent or guardian may act for a minor child, and MAL does not sell or share the data of
consumers it knows to be under 16 without affirmative authorization.

### §8 European Users and the General Data Protection Regulation (GDPR)

**Rights listed:** access, update or delete; rectification; objection (including to direct
marketing); restriction; portability; withdrawal of consent. Subject to exemptions, MAL "aim[s] to
take reasonable steps" to correct, amend or delete; identity may be verified first.
**Lawful bases named:** consent, or legitimate interests — to provide the Sites, to perform a
contract, where its interests are not overridden by the user's rights, and to comply with law.
**Transfers:** some data may be processed in the United States, which the page says "is not subject
to a finding of 'adequacy'" under Article 41, and for which MAL "rel[ies] on derogations set forth
in Article 49 of the GDPR"; use of the Sites is stated to be consent to US processing.
**Complaints:** a user may lodge a complaint with a supervisory authority in the UK or the EU Member
State of their habitual residence, place of work, or the alleged infringement.
**Representatives:** an EU Article 27 representative (ADVOKAT PRO, Oberhonnefeld, Germany,
`dataprotection@mail.myanimelist.net`) and a UK representative (VeraSafe United Kingdom Ltd., with
an online form, phone and London postal address on the page).

### §9 Brazilian Users and Lei Geral de Proteção de Dados (LGPD)

Rights listed: confirmation of processing; access; rectification of incomplete, inaccurate or
outdated data; anonymization, blocking or deletion of unnecessary data; information on consent and
its consequences; information on third-party disclosure; portability; deletion where processing was
consent-based; revocation of consent; **complaint to the ANPD** or to consumer-protection bodies;
objection to non-compliant processing; and information on, and review of, solely automated
decisions. Legal basis: consent or another LGPD basis.

### §10 Data Protection Officer

A DPO is **named**: "Atsushi Mizoguchi", MyAnimeList, 1-1-12, Sendagaya, Shibuya-ku, Tokyo,
151-0051, Japan, `legal@mail.myanimelist.net`.

### §11 Children

The Sites are not directed to children, and MAL states it does not knowingly collect data from
children, or let them register, without **verifiable parental consent**. Thresholds: **under 13 in
the US** (COPPA verifiable parental consent), **under 16 in Europe**, and **under 13 elsewhere**
outside Europe. If data is collected from a child without verified consent, MAL "will delete such
information." Minors above those thresholds may use the Sites only "with the permission and under
the supervision of your parent or guardian." A parent may review, correct or delete the child's data
or revoke permission, by request to `legal@mail.myanimelist.net` naming the child, the username and
the parent.

### §12 Confidentiality and security

Standard of care: "commercially reasonable technical, physical, and administrative procedures", with
access limited to staff or providers who need it and reasonable assurance sought from third-party
recipients. Disclaimer: "no data transmission or storage can be guaranteed to be 100% secure." MAL
states it will never ask for card details, login passwords or national ID numbers in insecure or
unsolicited communications. Deletion requests get "commercially reasonable efforts", with retention
where law requires and denial in certain cases.

### §13 Data Storage in Japan and the United States

Offices are in Japan; data is stored and processed in **Japan** and may also be stored and processed
in the **United States**. Visitors from other countries may have their data transferred to and
processed in Japan and the US, "subject to Japan and U.S. law". Use of the Sites, or providing
information, is stated to be consent to this.

### §14 Changes to this Privacy Policy

MAL may amend at any time; amendments are posted on the page and the date at the top states the last
revision. **Material** changes to how data is collected, used or disclosed are notified **by email**
to the account address (where one was given) or by notice on the Sites. Before using data for a
**materially different purpose**, users get an opportunity to opt out. Continued use after an
amendment "constitutes your acceptance." Data already collected stays under the rules in force when
it was collected. **No fixed advance-notice period is promised.**

### §15 Contacting Us

`legal@mail.myanimelist.net`, or post to MyAnimeList, Attn: Privacy Officer, 1-1-12, Sendagaya,
Shibuya-ku, Tokyo, 151-0051, Japan — for questions, requests **and complaints**.

---

## 2. The comparison

Our side is `app/onboarding/privacy.tsx` in full — its five parts are *What this app stores*, *What
leaves the app*, *Sharing your list*, *Deleting it*, and the non-commercial footnote — read together
with what the app actually holds server-side per `CLAUDE.md` guardrail #6 and
`prd/15-server-side-storage.md`: the library (the user's own marks), `mal_user_id` and the MAL
tokens if MAL is linked, the email if one was used, `privacy_consented_at`, and the import seed. No
episode-level progress; `mal_username` is no longer stored anywhere.

**The verdict key, stated so the table is checkable rather than impressionistic:**

- **`no-less-protective`** — a sentence in our notice carries the protection, at least as strongly as
  MAL's. Each such row quotes or points at that sentence; a row does not get this verdict otherwise.
- **`less-protective`** — MAL's policy confers a protection an end user could invoke, and our notice
  confers less or nothing. Silence counts here when the silence is what removes the protection.
- **`not-addressed`** — our notice is silent, and MAL's own provision is permissive (a licence to
  process, a statutory recital) rather than a protection our silence takes away. Still a gap in a
  notice, which is why §3 lists these too; not a shortfall against the §4(f) floor.

| Protection | MAL's policy | Our notice | Verdict |
|---|---|---|---|
| Inventory of what is held | §2, extensive (provided, automatic, third-party-sourced) | "What this app stores" enumerates library, MAL user id and tokens, email — and is complete for what we hold | `no-less-protective` |
| Passive / automatic collection | §2 collects IP, geolocation, device, server logs, click-through; §5 web beacons | "There is no analytics, advertising or tracking of any kind." — none collected at all | `no-less-protective` |
| Purpose limitation | §3, eight permissive purposes including Advertising and Statistical Analysis | No "how we use it" section; outbound purpose is given ("for the anime details and recommendations you see") but use of what is held is unstated | `not-addressed` |
| Stated retention period | §3 "any longer than reasonably necessary"; §7 table keeps posted and aggregate data **indefinitely** | Silent on retention | `not-addressed` |
| Deletion right | §5 may **deny** a request and keep copies; public comments survive deactivation; §12 "commercially reasonable efforts" | "Deleting it": "removes your library, your MyAnimeList link and this account itself, permanently and immediately" — unconditional, self-service, no exceptions | `no-less-protective` |
| Access to one's own data | §6 update by email; §7/§8/§9 statutory access rights | No stated access route and no contact address (the library is on screen, but the notice confers nothing) | `not-addressed` |
| Correction / rectification | §6, §7, §8 rectification; §9 rectification of outdated data | Silent — in-app editing is the mechanism, but no stated right | `not-addressed` |
| Portability / export | §7, §8, §9 portability | Silent; no export exists (the share link is publication, not portability) | `not-addressed` |
| Third-party disclosure | §4 service providers, strategic partners, affiliates, legal process, merger | "What leaves the app" names the one third party and bounds it: "a de-identified list of anime titles and genres to an AI provider (Groq): no email, no account id, nothing that identifies you" | `no-less-protective` |
| Sale of data | §4 aggregated data **may be sold**; §7 advertiser disclosures may be a CCPA "sale" or "sharing" | "It is never shared with other accounts or sold." | `no-less-protective` |
| Advertising | §3 *Advertising*; §5 *Third Party Online Advertising*, over which MAL has "no control" | "There is no analytics, advertising or tracking of any kind", plus the non-commercial footnote | `no-less-protective` |
| Cookies / local storage / DNT | §5 cookies, web beacons, a linked Cookie Policy, browser rejection, and no DNT response | Silent — and on web the app does keep a Supabase session and a persisted query cache in browser storage, which the notice never mentions | `not-addressed` |
| Children and minimum age | §11 verifiable parental consent under 13 (US) / 16 (Europe) / 13 (elsewhere); deletes a child's data; parental review, correction, deletion and revocation | Silent. No age gate, no parental route, and sign-up is open to anyone | `less-protective` |
| Where data is stored / international transfer | §13 names Japan and the US and asserts a basis; §8 names Article 49 for EU transfers | Silent on location. In fact the data sits in Supabase `ap-southeast-2` (Sydney) — `prd/8-closer-region.md` — and Groq is a further jurisdiction the notice names without locating | `less-protective` |
| Security measures | §12 "commercially reasonable technical, physical, and administrative procedures", plus the honest "no data transmission or storage can be guaranteed to be 100% secure" | Only an implicit fragment: tokens are "held on the server and never stored on your device". No stated standard of care, no no-guarantee disclaimer | `not-addressed` |
| Contact route | §15 email **and** postal address; §10 a named DPO; §8 named EU and UK representatives | No email, no address, no named person anywhere in the notice | `less-protective` |
| Complaint route | §15 complaints; §8 supervisory authority in the UK/EU; §9 the ANPD | None, and none implied | `less-protective` |
| Notification of policy changes | §14 posts amendments, dates them, **emails** material changes, and offers an opt-out before a materially different use | One-time consent (`privacy_consented_at`) with no version, no re-consent on change and no notification path; the screen shows only "You accepted this notice on this account." | `less-protective` |
| Jurisdiction-specific rights (CCPA / GDPR / LGPD) | §§7, 8, 9 in full, with named bases and enumerated rights | Silent | `not-addressed` |
| Non-discrimination for exercising rights | §7 *Non-Discrimination* | Silent (there are no tiers or incentives to discriminate with, but the notice says nothing) | `not-addressed` |
| Exposure of content the user publishes | §4 public activity may reach third-party sites and apps | "Sharing your list" is markedly more specific — what a link exposes, that it needs no account, that it stays live until revoked, that revoking is immediate, what is *not* on the page, and "Nothing about who opens the page is recorded." | `no-less-protective` |

**Counts: 21 rows — 7 `no-less-protective`, 5 `less-protective`, 9 `not-addressed`.**

**The shape of the result, stated plainly.** Where our notice speaks, it is consistently *more*
protective than MAL's, which §4(f) permits — it sets a floor, not a ceiling. Every shortfall is a
**silence**, and the five `less-protective` rows are the silences that remove a protection a MAL end
user has. None of them is about what the app *does*; all five are about what the notice *says*.

---

## 3. The gaps, and what it would take to close each

Named, not designed. Nothing here is a decision this reading is entitled to make; four of the five
are notice text, and the fifth is a product question.

1. **Children and minimum age** (`less-protective`). Closing it takes a stated minimum age and a
   parental route — and a decision first about whether this app wants an age gate at all, which is a
   product question for the user, not a wording fix. The §4(f) floor is MAL's own three thresholds.
2. **Where the data is stored** (`less-protective`). Closing it takes one sentence naming the
   jurisdictions: the Supabase region (`ap-southeast-2`, Sydney), and Groq for the de-identified
   title list the notice already discloses. Facts already known to the repo; nothing to research.
3. **Contact and complaint route** (`less-protective`). Closing it takes an address a user can
   actually reach, and a decision about what that address is for a single-developer personal app.
   MAL's floor is an email plus a postal address plus a named officer.
4. **Policy-change notification** (`less-protective`). Closing it takes a version on the consent
   record and a statement of what happens when the notice changes. The current column holds a
   timestamp and no version, so a changed notice is indistinguishable from the one consented to.
5. **The `not-addressed` nine** — purpose limitation, retention, access, correction, portability,
   browser storage, security, statutory rights, non-discrimination. These do not breach the §4(f)
   floor, and should not be treated as if they did. The two worth separating out: **browser storage**
   on web is a disclosure the notice currently lacks about behaviour that already ships, and
   **security** is the one place MAL's wording is better than ours in substance as well as presence
   (its no-100%-guarantee disclaimer is a protection *for the reader*, who is otherwise invited to
   over-trust).

### What changed after this reading — appended 2026-11-09, plan 32 step 2

**The table in §2 is deliberately not edited.** A reading records what was true on the date it was
read; silently flipping a verdict inside it would corrupt the one instrument that can find this app
short of the §4(f) floor, and leave nothing to compare a later state against. So the gaps above
stand as written, and what follows is what has happened to them since.

- **Gap 2, where the data is stored — closed.** `app/onboarding/privacy.tsx` gained a "Where it's
  held" section naming the Supabase region (`ap-southeast-2`, Sydney) and Groq as a US-based company
  that keeps nothing. It describes Groq by where the **company** is rather than where its servers
  are, because the former is known and the latter has never been read. **That sentence is now
  coupled to plan 3** (`prd/8-closer-region.md`): a region move makes it false, so the cutover has
  to update it.
- **Gap 3, contact and complaint — *moved*, not closed.** `REPORT_EMAIL`
  (`src/domain/contact.ts`) is shown on the Account screen and in the privacy notice, and the notice
  invites reports and complaints in as many words. **It does not reach MAL's floor**, which is §15's
  email *plus* postal address *plus* §10's named officer, and ours is reachable only by someone who
  already has a signed-in account — the public share page carries the repository URL and no address,
  by the user's decision of 2026-11-08 not to publish one. **So the right description of these two
  rows today is "better than silence, short of the floor", and a future reading should rate them
  afresh rather than inherit either verdict.**
- **Gaps 1, 4 and 5 — untouched.** Children/minimum age remains the product decision this reading
  declined to make; policy-change notification still needs a version on the consent record, which is
  a schema change; the `not-addressed` nine are unchanged, **including browser storage**, which is
  still a disclosure the notice lacks about behaviour that already ships.
- **One thing this note cannot claim.** It was written in the same sitting as the code it describes
  and **before that code's own check had been run**. If the check fails, this section is what to
  correct first.

---

## 4. Finding A — does MAL's policy place obligations on third-party API applications?

**No.** The policy mentions API applications exactly once, in §4, and in both halves the audience is
the *user*, not the developer. §4 says MAL "may deploy technology such as application programming
interfaces" for third-party developers, and that public activities such as community comments may be
made available to third-party sites and apps, which "may also collect, process and disclose your
information" — telling users to review those apps' privacy policies before using them. That is the
whole of it.

**So the floor §4(f) imposes comes entirely from the API agreement, not from this page.** The policy
describes MAL's own practices and places no duty on us; what makes its contents binding on this app
is §4(f) of the agreement and nothing in the policy itself. Two consequences worth keeping: MAL's
policy will never tell us we are out of compliance, so this comparison is the only instrument that
can; and MAL's own §4 instruction that users should read third-party apps' policies is precisely the
expectation our notice has to satisfy — it is MAL telling its users that a notice like ours exists
and is worth reading.

**Searched for and absent:** no section on developer obligations, no API terms by reference, no
end-user-facing promise about what API applications may or may not do. §§1–15 were all read.

---

## 5. Finding B — what our notice claims that MAL's does not, or could not

**No contradiction was found.** Nothing our notice says is inconsistent with MAL's policy. What
follows is the asymmetry in the other direction, which §4(f) permits — but two of these are claims
we have to *keep*, and that is the point of recording them.

**More protective, and safe to be so:**

- **"There is no analytics, advertising or tracking of any kind."** Untrue of MAL, whose §2 collects
  IP, geolocation and device data and whose §3 and §5 are substantially about advertising. It is
  true of us as of this read: no analytics SDK in `package.json`, and no analytics, telemetry or
  tracking call anywhere in `src/`, `app/` or `supabase/functions/`.
- **"It is never shared with other accounts or sold."** MAL's §4 permits selling aggregated data and
  §7 concedes advertiser disclosures may be a CCPA "sale". Ours is an absolute, and matches the
  Non-goals.
- **Deletion that is "permanent and immediate"** against §5's power to deny a request and keep
  copies, and §12's "commercially reasonable efforts".

**Claims we cannot keep for free — each a hostage, not a problem today:**

- **The absolute wording of "no tracking of any kind" does not carve out infrastructure logs.** The
  app has no analytics, but Supabase and Render keep their own request logs as any host does, which
  a strict reader of an absolute claim could call tracking. The claim is defensible as written —
  about what *this app* does — and it is worth knowing it is absolute rather than hedged, because
  adding any first-party measurement later makes the notice false rather than merely incomplete.
- **"Nothing about who opens the page is recorded"** (the share link) is the same shape, and tighter:
  it is a claim about a public web route whose host does log requests. True of the app's own code —
  `app/s/[slug].tsx` records no viewer and stores no identifier — and worth not restating more
  broadly than the code can carry.
- **"Anime data comes from MyAnimeList and remains subject to MyAnimeList's own privacy policy and
  terms"** is accurate and sits well with MAL's own §4 advice. Note the dependency it creates: §14
  lets MAL amend that policy at any time with no fixed notice period, so our footnote points at a
  moving document and the floor this file measures against can move under it. That is the reason the
  README's re-read rule applies to this file specifically.

---

## 6. Finding C — the timing half of §4(f), which this app does not meet

**The clause.** §4(f) requires the privacy policy be **"displayed and consented to"** before
**"download, installation or sign up"** (quoted from [`mal-api-agreement.md`](mal-api-agreement.md)
finding 8; the agreement was not re-fetched for this file).

**What the code does.** `app/(tabs)/index.tsx` runs its gates in order, and the session gate comes
first:

```tsx
if (!session) {
  return <Redirect href="/onboarding/login" />;
}
...
if (!privacyConsented) {
  return <Redirect href="/onboarding/privacy" />;
}
```

Consent is therefore reachable only once a Supabase session exists. It could not be otherwise as
built: `privacy_consented_at` is a column on `user_library_meta`
(`supabase/migrations/20261011000000_privacy_consent.sql`), keyed to a `user_id` that does not exist
until the account does.

**The gap.** On all three auth paths — email/password, "Continue with MyAnimeList", and guest
anonymous sign-in — the account is **created before** the notice is displayed. Consent lands after
sign-up, where the clause asks for it before. The MAL path is the sharper case: the OAuth exchange
has already completed and `mal_user_id` and the MAL tokens are already in `mal_accounts` by the time
the notice is first shown.

**What is right about the current design, so it is not mistaken for the gap.** The screen's own
comment claims consent must come "before step 6 ever sends anything out of the app", and that is
true and holds: the gate order puts consent ahead of the MAL import, of Groq and of the share link.
Every *data* flow is behind consent. It is **sign-up itself** that is not, and that is the clause's
word.

**What closing it would take:** showing the notice as a step of `app/onboarding/login.tsx` before any
of the three sign-in actions fire, with consent held client-side until a session exists to attach it
to — one sentence, not a design, and the "held until" part is the whole of the difficulty.

---

## 7. Re-read of §11 and §14 — 2026-11-18, plan 49 / `prd/35` q1

**Result: unchanged.** Every figure, clause and date this file records for §11 and §14 is still
exactly what the live page says, and the page's own `LAST UPDATED` has not moved. **Nothing below
corrects anything above.** That is the useful finding: the §4(f) floor these two sections set has
not shifted under the comparison in §2, so the gap-1 and gap-4 descriptions in §3 can still be
leaned on as written.

- **Source:** https://myanimelist.net/about/privacy_policy — the same single URL, fetched once. No
  other `myanimelist.net` page was requested and the PDF was not fetched. Reading terms, not data,
  per guardrail #3's carve-out; nothing from this page is parsed into the app.
- **Scope:** §11 and §14 only, by instruction. **§§1–10, 12, 13 and 15 were not re-read**, so this
  section says nothing about whether they changed. Treat the 2026-11-08 reading as current for them
  and as *undated-since* rather than *verified*.
- **How it was read, and why the quotes are longer this time.** The page was fetched whole (95,883
  bytes of HTML) and the text extracted and read locally, so **the 125-character quotation cap noted
  in the 2026-11-08 preamble did not apply** and the clauses below are full verbatim sentences. This
  is the better method for a terms re-read and is worth reusing.
- **The page states no machine-readable date of its own beyond the visible line:** the response
  carried **no `Last-Modified` and no `ETag`** header (`Cache-Control: no-cache`,
  `Akamai-Cache-Status: NotCacheable`). So the visible `LAST UPDATED` line and the PDF filename are
  the only staleness signals this page offers — the same silence `mal-api-v2-fields.md` records for
  the API reference.

### The page's own date — unchanged

`LAST UPDATED: October 16, 2026`, verbatim, at the top of the page. The PDF link is still named
`Privacy_Policy-MyAnimeList_20261016.pdf`, which agrees. **Identical to the 2026-11-08 read**, so
the policy has not been revised in the ten days between the two readings.

### §11 Children — the three thresholds, verbatim

The section carries three named subheadings: *Information for parents and guardians*, *Collection,
use and disclosure of children's information*, and *Parental consent, choices and access*.

| Threshold | Territory | The policy's own words |
|---|---|---|
| **Under 13** | **The U.S.** | "children under the age of 13 in the U.S. may access the Sites if, and only if, we have obtained verifiable parental consent from their parent or guardian in compliance with the Children's Online Privacy Protection Act ("COPPA")" |
| **Under 16** | **Europe** | "children under the age of 16 in Europe ... are only allowed to access the Sites with verifiable parental consent" |
| **Under 13** | **Outside Europe** (i.e. everywhere that is neither Europe nor, specifically, the U.S.) | "children under age 13 outside of Europe are only allowed to access the Sites with verifiable parental consent" |

The second and third share one sentence: "Similarly, children under the age of 16 in Europe and
children under age 13 outside of Europe are only allowed to access the Sites with verifiable
parental consent." The same three numbers are restated in the second subsection — "personal
information of children under the age 16 in Europe and under age 13 in the U.S. (and elsewhere
outside of Europe)" — which is where the policy itself makes explicit that the U.S. figure and the
rest-of-world figure are the same 13.

**A precision this file did not previously spell out, and `prd/35` q1 should not get wrong: these
are not minimum ages below which access is barred. They are the lines at which parental consent must
be *verifiable*.** Below the line, access is permitted **with** verifiable parental consent — the
U.S. clause says so in as many words ("may access the Sites if, and only if, we have obtained
verifiable parental consent"). Above the line, permission is still required, just not verifiably:
"If you are a minor age 16 or over in Europe, a minor age 13 or over in the U.S. or elsewhere, or an
individual considered a child in another jurisdiction, you may only use the Sites with the permission
and under the supervision of your parent or guardian." So **MAL states no hard floor age anywhere in
§11** — the whole of minority is consent-gated, and the three numbers only change whose verification
is needed. Read literally, the second sentence also reaches "an individual considered a child in
another jurisdiction", which is an open-ended fourth category with no number attached to it.

**The parental route, which is the part a gap-1 decision would have to match.** Stated under
*Parental consent, choices and access*: a parent or guardian who has given permission can, "at any
time", (1) "Review, correct, or delete the child's personal information; and/or" (2) "Revoke
permission for us to further collect, use or disclose the child's personal information." The
mechanism is email: "please contact us at legal@mail.myanimelist.net with your request or question.
Please be sure to include your child's name and username and your name." **Plus a deletion
commitment that runs without any request:** "In the event that we learn that we have collected
personal information from a child under age 16 in Europe or under age 13 in the U.S. or elsewhere
without verification of parental consent, we will delete such information." The section also commits
to retaining children's data "only as long as is necessary to fulfill the purpose for which it was
collected" — a firmer retention promise than §3's general "reasonably necessary", and the one place
in the policy where a retention limit is tied to a stated purpose.

### §14 Changes to this Privacy Policy — the mechanism, verbatim

The whole section is six sentences; the mechanism is five of them.

1. **Right to amend, no limit:** "This Privacy Policy may be amended by us from time to time and we
   reserve the right to do so at any time."
2. **How a change is published:** "Any amendments to the Privacy Policy will be posted here and the
   date indicated on the top of the Privacy Policy will state the date the Privacy Policy was last
   revised."
3. **Active notification, for material changes only:** "If we make any material changes in the way
   we collect, use, and/or disclose personal information that may impact you, we will notify you by
   sending an email to the email address associated with your user account (if you have chosen to
   provide an email address) or by otherwise providing notice through the Sites."
4. **Opt-out, for a materially different purpose only:** "Before we use your personal information
   for a purpose that is materially different than the purpose we collected it for or that you later
   authorized, we will provide you with the opportunity to opt out."
5. **Deemed acceptance:** "Your continued use of our Sites after any amendments to the Privacy Policy
   constitutes your acceptance of the new Privacy Policy."

**Notice period: none.** Re-confirmed. No number appears anywhere in §14 — not a day, not a period,
not "in advance". Amendment is effective on posting, and the only timing commitment in the section
is that the date line will be updated. Note also that the email route is **conditional twice over**:
it is owed only for *material* changes, and only "if you have chosen to provide an email address" —
so a MAL user without an email on file is notified by nothing but the posting itself. Both the email
and the opt-out are gated on MAL's own judgment of materiality, which §14 does not define.

**The clause this file summarises as "data already collected stays under the rules in force when it
was collected" — quoted in full:**

> "Information collected prior to the time any change is posted will be used according to the rules
> and law that applied at the time the information was collected."

Two details the earlier one-line summary flattened, now recorded: the operative moment is **when the
change is posted**, not when it takes effect or when the user is notified; and the clause binds MAL
to "the rules **and law**" of that time, which is broader than the policy text alone.

### What this means for the two gaps that depend on these sections

Stated so the re-read is usable, and nothing in §2's table is edited — same discipline as the
2026-11-09 note.

- **Gap 1 (children and minimum age, `less-protective`) is unchanged and still open.** The floor is
  still MAL's three thresholds, and the re-read sharpens rather than moves it: matching MAL would
  mean a verifiable-consent route below 13/16/13 **and** a stated parent-permission expectation above
  it, plus a parental review/correct/delete/revoke channel and an unprompted-deletion commitment.
  Our notice still has none of it, and this remains the product decision the 2026-11-08 reading
  declined to make.
- **Gap 4 (policy-change notification, `less-protective`) is unchanged and still open.** MAL's floor
  is posting + a dated revision line + email on material change + an opt-out before a materially
  different use. Ours is still a single unversioned `privacy_consented_at` timestamp. Worth noting
  the floor is lower than it first looks — no notice period, materiality judged by MAL, email only
  if one was given — so closing this gap is nearer than §2's verdict suggests: a version on the
  consent record plus a dated notice line would clear most of it.
- **The dependency recorded in §5 is re-confirmed and is why this re-read happened at all.** §14 lets
  MAL amend at any time with no notice period, so our footnote points at a document that can move
  without warning. It has **not** moved as of 2026-11-18. That is a fact with a date on it, not a
  settled one.

---

## 8. What plan 49 did to gaps 1 and 4 — appended 2026-12-07, plan 49 step 8

**The table in §2 is still deliberately not edited**, for the reason the 2026-11-09 appendix gives:
a reading records what was true on the date it was read, and flipping a verdict inside it would
corrupt the one instrument that can find this app short of the §4(f) floor. The two rows are
re-rated **here**, each with the sentence that carries the protection quoted — which is what §2's
own verdict key demands of a `no-less-protective` row — and §2's wording stands as the 2026-11-08
record.

**What landed between the two dates, so the rest of this section is checkable.** A notice version on
the consent record (`20261203000000_privacy_notice_version.sql`, two nullable columns with no default
and no backfill, **applied on production 2026-12-06** — 26 of 26 migrations, no drift), the five gates
that read it, and two new sections in the notice itself. The number is
`CURRENT_PRIVACY_NOTICE_VERSION = 1` in `src/domain/consentGate.ts`, duplicated for Deno in
`supabase/functions/_shared/privacyNotice.ts` with a test pinning the two together. **It has never
been bumped and 1 is the notice as it reads now:** nothing wrote a version before 2026-12-05, so
every record in existence is `null`, which both gates read as *behind* rather than as absent.

### Gap 1, children and minimum age — **moved, and the remainder is a recorded decision rather than an open shortfall**

**Verdict: still `less-protective`.** That is not what `prd/35` criterion 4 asked for — see the last
subsection.

**What the notice now carries**, under *If you're a parent or guardian*
(`app/onboarding/privacy.tsx`), with the address coming from `src/domain/contact.ts`:

> "This app does not ask anyone's age and stores nothing about one. If a child of yours has an
> account here and you want to know what it holds, have something corrected or removed, or take back
> the consent given on this notice, email … and say which account you mean — the email address it was
> signed up with, or that it is a MyAnimeList login or a guest. There is no settings screen for any of
> this: that address is the route, and the deletion it leads to is the same permanent one described
> above."

Matched against §11's *Parental consent, choices and access*, which is the part of MAL's floor a
parental route has to meet:

- **Review, correct or delete the child's personal information — matched**, by the same mechanism MAL
  uses (an email address, with the account named). The deletion half is *stronger*: `delete-account`
  is "permanently and immediately", against §5's power to deny a request and keep copies and §12's
  "commercially reasonable efforts".
- **Revoke permission for further collection — matched in words** ("take back the consent given on
  this notice"), and here revocation and deletion are one act, there being no processing that
  continues without the account.
- **No response period is promised, and that matches** — MAL promises none for this route either
  (§7's 45 days is the CCPA verifiable-request path, a different clause).
- **Reachable by a parent who has no account.** The notice is the app's first screen when there is no
  session, so the address can be read before signing up. Worth recording because the 2026-11-09 note
  rated gap 3's address as "reachable only by someone who already has a signed-in account", which
  this does not sit easily beside. **That is an observation, not a re-rating of gap 3**, which is
  outside this step's scope and should be rated afresh by whoever next reads it.

**What is not matched, and will not be:**

- **The three verifiable-parental-consent thresholds** (13 U.S. / 16 Europe / 13 elsewhere) and §11's
  permission-and-supervision expectation above them. `prd/35` q2 was answered **(d) — no age gate,
  recorded as a decision** — at sign-off on 2026-11-18, after the §7 re-read found those numbers are
  the lines at which parental consent must be *verifiable* rather than floor ages; a 16+ affirmation
  would have been stricter than MAL's own policy, and asking no age collects less. **Neither of those
  is the same thing as conferring the protection, and this appendix does not pretend otherwise:** a
  child can create an account here with no parent involved, which is what §11 confers on a MAL user
  and our notice does not.
- **The unprompted-deletion commitment.** MAL deletes a child's information on *learning* it was
  collected without verified parental consent, with no request needed. We have no equivalent and
  could not act on one, having deliberately no age to act on.
- **The children-specific retention promise** — §11's "only as long as is necessary to fulfill the
  purpose", which is firmer than MAL's own general wording. Our notice states no retention period at
  all; that is gap 5's `not-addressed` row and is unchanged.

**So the right description of this row today is the one the 2026-11-09 note used for gap 3: better
than silence, short of the floor.** What narrowed is the route; what stayed is the gate, by choice.

### Gap 4, notification of policy changes — **closed**

**Verdict: `no-less-protective`**, on the sentence quoted here.

**What the notice now carries**, under *If this notice changes*:

> "When this notice changes in a way that matters, the app shows it to you again and asks you to
> accept it before you carry on — on every kind of account, a MyAnimeList login and a guest included.
> That is the only way you will be told: this app sends no email and keeps no mailing list. Anything
> already stored stays under the version of the notice you accepted when it was collected."

Against §14's five mechanism sentences, as §7 of this file records them verbatim:

| §14's floor | Ours |
|---|---|
| Amendments are posted and a revision date is shown at the top | **Not matched as a date** — the notice shows neither a version nor a revised-on line, and nothing in the app displays either value. It is not a protection lost: the user is not left to notice a change for themselves, they are stopped and asked. |
| Email on material change, "if you have chosen to provide an email address" | **Not matched, and it was unavailable rather than declined.** The MAL path's address is synthetic at `mal-users.animetracker.app`, a domain this project does not own, with `email_confirm: true` so nothing delivers; a guest has no address at all; nothing in the repo sends mail but Supabase's own auth templates. MAL's own email half is conditional twice over — material change *and* an address on file. |
| "Your continued use … constitutes your acceptance" (clause 5) | **Stronger, and stated precisely because the mechanism is easy to overstate.** Continued use is never acceptance here: a behind-version account answers `notice` and is stopped with nothing else to press, on all three auth paths, **unless this device has itself accepted the current notice**, in which case `consentDestination` answers `flush` and moves that acceptance onto the account. So there is always an affirmative acceptance of the notice as it reads now — on the account, or on the device in front of the person — and never a lapse into deemed consent. A blocking re-consent also reaches the two account kinds an email could not. |
| An opt-out before a materially different purpose | **Out of scope by decision**, recorded in `prd/35`: there is no purpose-varying feature and no settings surface to put an opt-out on. Revisit it when one of those exists. |
| "Information collected prior to the time any change is posted will be used according to the rules … that applied at the time" | **Matched in substance, and it is the only clause here with machinery under it.** `privacy_consented_at` is the earliest acceptance and is never overwritten; `privacy_notice_accepted_at` and `privacy_notice_version` are the most recent, written together. The §4(b) records duty and this clause are what those two columns exist to keep. |

**The mechanism, stated once so it is not inferred.** `acceptedCurrentVersion` is
`version !== null && version >= CURRENT_PRIVACY_NOTICE_VERSION` — `>=` so that an older bundle
reading a row written by a newer one does not re-gate and then write the older version back over it,
and `null` is behind rather than absent. Whether a change "matters" is a human's judgement at bump
time, which is what q4 chose an integer for over a content hash. The pairing is held by
`__tests__/privacyNoticeVersion.test.ts`: the copy cannot move without the number, nor the number
without the copy. **So the failure this mechanism cannot have is the silent one** — crediting an
account with having read words it never saw; what it can have is a bump for a trivial edit, which
costs friction and not a protection.

### What this appendix cannot claim

Three limits, in the spirit of the 2026-11-09 note's own last bullet (written before its code's check
had been run — the same is true here).

- **Two of the five gates are not deployed.** `npx supabase functions list`, read 2026-12-07:
  `taste-profile` and `taste-candidates` are both at **v5, last deployed 2026-11-13**, while
  `_shared/privacyNotice.ts` landed 2026-12-05. **In production those two still ask whether consent
  exists, not which notice it was for.** The notice's promise is about re-showing the notice, which is
  the client gate's job and is in the bundle — but the server backstop described in
  `_shared/privacyNotice.ts`'s header is not live, and the deploy is owed.
- **Check `BX` has not been run**, so no human has yet read the new sections on a device or watched a
  device record survive a relaunch. If it fails, this section is the first thing to correct.
- **Whether the deployed web bundle carries this copy is not established from here.** The text is in
  the repo; the Render site's build date was not read.

### The criterion this appendix cannot meet, and why it is reported rather than worked around

`prd/35` success criterion 4 is *"Rows 1 and 4 of the §4(f) comparison move off `less-protective`"*.
**Row 4 does; row 1 does not, and could not once q2 was answered (d).** The criterion was written
before q2 was answered and the two are simply inconsistent — closing row 1 means a
verifiable-parental-consent gate, which is the thing that sign-off declined. The decision stands
untouched; what is corrected is the factual claim about where it leaves the comparison, which is the
line this repo already walks for a PRD. **Step 8's own wording anticipated this** — it asks for rows 1
and 4 recorded "as closed **or declined**" — so the outcome is within the step as specified, and only
the success criterion overreached.

**Counts, if §2's table were re-rated today: 9 `no-less-protective`, 3 `less-protective`,
9 `not-addressed`.** Derived rather than carried: the five `less-protective` rows of 2026-11-08 were
children/minimum age, where-the-data-is-stored, contact route, complaint route and
notification-of-policy-changes; the 2026-11-09 appendix closed the second, this one closes the fifth,
and the remaining three are children/minimum age (above) plus the two gap-3 rows the 2026-11-09 note
rated "better than silence, short of the floor". The nine `not-addressed` are untouched. **The table
itself still reads 7 / 5 / 9, which is correct for 2026-11-08** and is not edited.
