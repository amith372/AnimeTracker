// How someone reaches us, and the one rule about where each route may appear.
//
// Plan 32 / prd/16-abuse-reporting.md. MAL's API agreement §4(c) requires "a resource for users of
// Your Applications to report abuse of Your Applications", and before this file the app had none:
// no address, no contact line, no report surface anywhere. §4(f) separately makes our privacy
// notice's adequacy turn on MAL's own, whose §15 gives an email and a postal address — so the same
// two strings answer three shortfalls (§4(c), and §4(f)'s contact and complaint rows) rather than
// one. That is why this is a very small file behind a long comment.
//
// **The two constants are not interchangeable, and that is the whole point of the file.** Decision 1
// of the PRD's step 1: no address of the user's appears on a public route. The Account screen and
// the privacy notice are reachable only with a session, so they carry REPORT_EMAIL. The public share
// page — served to anyone holding a URL, with no session and no account — carries REPOSITORY_URL
// instead and no address at any point. `__tests__/contact.test.ts` is the executable form of that
// rule, because the failure mode is a later change reintroducing the address on the public page
// where nothing would notice.
//
// Pure and import-free so Jest can test it directly, the same split src/domain/appUrl.ts uses.

/**
 * The address shown on the two auth-gated surfaces, and the only contact route this app has.
 *
 * Behind a session by decision, not by accident — see the file comment. A reader of the privacy
 * notice has just been told what the app stores about them, which is the moment they are most
 * likely to want to say something back, and until this existed there was nothing to say it to.
 *
 * It is deliberately *not* a `mailto:` anywhere it is rendered (decision 4). A device with no mail
 * client registered and a browser with no handler both answer a `mailto:` by doing nothing at all,
 * which leaves the user holding neither a working link nor an address they can copy — the same
 * silent-failure shape as a copy button that is absent. Visible text always works.
 */
export const REPORT_EMAIL = 'amith9435@gmail.com';

/**
 * What the public share page offers instead of an address.
 *
 * Already public, already named in `CLAUDE.md`, and it costs no address of the user's — which is
 * what makes it the answer to decision 1 rather than a compromise invented here. **Its weakness is
 * recorded rather than glossed:** filing anything on GitHub needs a GitHub account, so a stranger's
 * route is genuinely thinner than an account holder's. Reading the repository needs no account;
 * filing does. The alternative that reaches a stranger with neither an address nor a GitHub account
 * is a report form, which was offered at step 1 and declined — a public write endpoint, a new table
 * and the loss of the privacy notice's "It asks the viewer for nothing: no login, no tracking, no
 * record of who looked", which stays true because of that refusal.
 */
export const REPOSITORY_URL = 'https://github.com/amith372/AnimeTracker';
