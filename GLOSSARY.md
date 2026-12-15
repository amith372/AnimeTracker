# AnimeTracker

A personal tracker for how far through each anime you are. One account's library is a set of
**series**, each made of **entries** the user **marks**; everything else in the app — the status a
series shows, what it suggests next, what it draws — is read off those marks.

**This is a lookup, never a second opinion.** On any conflict `SPECS.md`'s Data model and
status-derivation table win and this file is corrected, the same way a PRD wins over
`build_plan.md`.

One word is used in two namespaces, deliberately and unavoidably: **Watched** names both a mark on
one entry and a status on a whole series. Each is defined once below, in its own section, and the
qualifier in the heading is how they are told apart in prose.

And one word names two unrelated things in code: **kind**. An *entry's* kind is its
season-or-movie — `series_entries.kind`, a stored column with a check constraint on
`'TV_SEASON' | 'MOVIE'`. A *status'* kind is the discriminant of the six-status union in
`src/domain/seriesStatus.ts`, which is never stored anywhere: no `status` column exists, only
`manual_status`. **This is not the *Watched* case** — that is one concept living in two scopes,
defined once each below; these are two concepts that happen to share a field name and nothing
else. In prose *kind* still means the entry's, which is what the *Avoid* line under **Half** is
there to hold.

## Language

### A show and its parts

**Series**:
One grouped show — a chain of seasons plus any related films — tracked as a single thing, even
though MyAnimeList lists each of its parts separately.
_Avoid_: show, title, anime (for the group), franchise

**Entry**:
One MyAnimeList anime record inside a series: a single season, or a single film.
_Avoid_: item, episode, anime (for the part)

**Season**:
A TV entry (`TV_SEASON`), carrying its place in the series' running order.

**Movie**:
A film entry (`MOVIE`). The counts phrase says "movies"; the one place the app says "films" is the
shape line on a not-yet-tracked result, where "Movie" already means the whole series beside it.
_Avoid_: feature, OVA (an OVA is not tracked at all)

**Standalone movie**:
A series whose only entry is a film with no TV chain to belong to (`STANDALONE_MOVIE`).

**Root MAL id**:
The MyAnimeList id a series' relation chain is followed from, usually its first season — the one id
that identifies a series.
_Avoid_: parent id, series id (that is the account-local identifier, not this)

**Arc**:
A named stretch of episodes inside one entry, ticked in the entry's place when the entry is too
long to be one checkbox. Exactly one series has them.

### Marking an entry

**Mark**:
The user's own answer about one entry. Three values, and nothing in the app infers a fourth.
_Avoid_: tick (the gesture, not the value), watched flag, progress

**Unwatched** (`UNWATCHED`):
No answer given yet — the only mark that leaves something outstanding.

**Watched**, of an entry (`WATCHED`):
Seen it.

**Won't watch** (`WONT_WATCH`):
Deliberately never going to see this one — a recap season, a filler film. Drawn and spoken of as
*skipped*, which is a different thing from not having got to it yet.
_Avoid_: ignored, hidden, skipped-meaning-not-yet

**Resolved**:
A mark that is not Unwatched. Both of the other two count, which is what lets a show you are
genuinely finished with reach a finished status.

### A series' status

**Status**:
Where the user stands on a whole series. Six of them, and a series is always in exactly one. In
code the union carrying them is discriminated on a field named `kind` — the second of the two
meanings the header declares, never an entry's season-or-movie.

**Manual status**:
A status the user assigned outright. It wins over derivation and sticks until changed.

**Derived status**:
A status worked out from the series' marks, in force whenever no manual status is set.

**Auto** (`NONE`):
The absence of a manual status, offered as a choice so an override can be undone. Not a seventh
status, which is why it never appears on a series. Reads "Auto — from your watch marks" in a list
and "Track marks" on a chip.

**Plan to watch** (`PLAN`):
Manual: means to start it, has not.

**Currently watching** (`CURRENTLY_WATCHING`):
Manual: in progress right now.

**Dropped** (`DROPPED`):
Manual: abandoned, and stays abandoned even when a new season appears.

**Watched (forgot details)** (`WATCHED_FORGOT`):
Manual: saw it, but which entries were seen is unknown. It has no MyAnimeList equivalent, so only
the user can set it.

**Watched**, of a series (`WATCHED`):
Derived: no manual status, and every entry resolved.

**Part-way through** (`WATCHED_PARTIAL`):
Derived: no manual status, and something still outstanding. The name of the bucket, carrying no
numbers, used wherever there is no one series to read them from.

**Watched X/Y**:
What Part-way through is called when there *is* a series to read — "Watched 3/5 seasons, 2/3
movies".
_Avoid_: partially watched, in progress

**Half**:
One of the two independent backlogs a series' progress is counted in, seasons and movies. Either
can be empty, and an empty half is left out of every form the progress takes rather than written
as 0/0.
_Avoid_: category, kind (that is an entry's season-or-movie)

**Consecutive run**:
How the seasons half is counted: the unbroken stretch of resolved seasons from season one, so a gap
stops it. The movies half has no order to break, so it is a plain tally.

**Count scope**:
The Library lens that counts one half and ignores the other. A way of looking, never stored, so
switching back restores the real answer exactly.

**Liked**:
A user mark on a series they finished, saying they loved it rather than merely saw it. It is a
recommendation signal, not a status.

**New season available**:
Set when the monthly sync finds a season that did not exist the last time it looked — the flip that
turns a finished show back into one with something outstanding.

### Reconciling

**Reconcile**:
Correcting the marks on shows an import left looking unfinished. A permanent, resumable job over
the real library, not a step in onboarding.

**Reconcile queue**:
The shows still wanting a look: Part-way through, more than one entry, never reviewed. A view over
the derived status and never a second opinion on it.

**Reviewed**:
The user having confirmed that one show's marks read correctly. It is what takes that show out of
the queue, and nothing puts it back.

### Recommending

**Catch up**:
What to watch next on shows already begun — the earliest outstanding season and the earliest
outstanding film of each, never every outstanding entry.
_Avoid_: continue watching, backlog, up next

**For you**:
Shows the library does not hold at all, ranked. The other half of the Recommendations screen, kept
apart from Catch up rather than blended with it.
_Avoid_: recommended for you, suggestions feed

**Recommendation source**:
A series whose own history is allowed to inform a ranking: watched, or part-way through. A dropped
show never is.

**Taste profile**:
A short description of the reader's taste, written by a model from titles in our own database. The
only model-authored words anywhere in the app.
_Avoid_: user profile (that is an account), preferences

**Taste fingerprint**:
A digest of which series are liked, finished and dropped. It is what makes a stored profile or a
stored ranking stale, and what makes an ordinary tick cost nothing.

**Drop reasons**:
Why a show was abandoned: a **set** of fixed codes, never free text and never just one. Six codes
exist and any non-empty combination of them is a legal answer, de-duplicated and held in the codes'
own drawing order rather than alphabetically (`src/domain/dropReason.ts`). Stored as
`series.drop_reasons`, a jsonb array. They reach the taste profile and never the ranker.
_Avoid_: drop reason, singular (it was one code until plan 40, 2026-11-25, and the old
`series.drop_reason` column still exists unwritten)

**Drop point**:
A coarse bucket for how far in a show was abandoned — none, early, half, most. Coarse on purpose,
so it moves at most a few times over a series' life.

**Generated candidate**:
A title a model suggested that has since been found on MyAnimeList and matched closely enough to be
believed. An unmatched suggestion is discarded rather than shown.

### Drawing it

**Rollup**:
A series' two halves taken together as its progress — the thing the wording and the drawing below
are each a form of.

**Counts phrase**:
The "3/5 seasons, 2/3 movies" fragment itself, shared by every surface that states progress so no
two can word it differently.

**Progress meter**:
The drawn rollup: one track per half, stacked, seasons first, and only on a series part-way
through. Never one track for both halves added together.
_Avoid_: progress bar (that is the determinate one, for a task in flight)

**Track**:
One bar of the meter — one half's worth, with the seen part filled, the skipped part filled more
faintly, and the rest left empty.

**Status dot**:
A small filled circle in one of the six status colours, always paired with that status's words
beside it. Never the only channel.

**Register**:
Which of the two layouts is in force: phone, or wide web. There is no third and no in-between, and
native never leaves the phone register.
_Avoid_: breakpoint (that is the number), mobile/desktop mode

### Accounts, MyAnimeList and sharing

**Guest**:
A real, temporary account with full read and write access — not a read-only mode. It can be
converted in place, keeping everything already written under it.
_Avoid_: anonymous mode, demo mode, trial

**MAL link**:
A MyAnimeList identity attached to the signed-in account. Optional, separate from how the account
was created, and the gate on everything that needs MyAnimeList.
_Avoid_: MAL login (that is one way to get an account), connected account

**Import**:
Reading the user's MyAnimeList list into the library and saving its marks. It only ever adds, so
nothing the app knows and MyAnimeList does not can be lost by running it.

**Monthly sync**:
The scheduled re-walk of each tracked series' relations looking for seasons that have appeared
since. Also what the "Check for new seasons" button runs.

**Push**:
The one action that writes to MyAnimeList: copying three of the series statuses onto the user's own
list, on request and behind a confirmation. Everywhere else MyAnimeList is read-only.
_Avoid_: sync (that is the monthly one, and it reads), export, upload

**Share link**:
One revocable public URL per account showing that library read-only. Revoking it kills that URL
permanently; re-sharing mints a different one.

**Slug**:
The unguessable token in a share link that stands for the library. The client cannot choose or
change one.

**Display name**:
The name the app greets the signed-in user by — their email's local part, else "Guest" for a guest,
else nothing rather than a guess. **The MyAnimeList username used to win here and was removed**
(plan 31 step 4, 2026-11-08): it is personal information of a MAL user held on our server, one of
the three things `CLAUDE.md` guardrail #6 puts inside MAL §3(c)'s scope. So an account created by
"Continue with MyAnimeList" has no name to show and is greeted "Welcome back".
