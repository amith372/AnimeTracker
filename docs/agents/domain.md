# Domain Docs

How the installed engineering skills should consume this repo's domain documentation. Written by
hand (build_plan.md plan 2, 2026-11-08) rather than by `setup-matt-pocock-skills`, which is not
among the installed skills — so this file follows that skill's template and its consumer rules, with
this repo's actual answers in place of the defaults.

**Layout: single-context.** One `GLOSSARY.md` at the repo root, no `GLOSSARY-MAP.md`, and no
monorepo (no `pnpm-workspace.yaml`, no `workspaces` field, no `packages/`).

## Before exploring, read these — in this order

1. **`GLOSSARY.md`** (repo root) — 53 terms in seven clusters. The vocabulary, and nothing else:
   deliberately free of implementation detail, exactly as the `domain-modeling` skill requires of a
   glossary. **It is a lookup, never a second opinion** — its own header says so.
2. **`SPECS.md`** (repo root) — the product spec: the `## Data model` (every table, column and RLS
   rule), the `### Status derivation` table, and feature specs §1–§9 with the MAL endpoint each
   uses. **This is the authority on behaviour.** On any conflict with `GLOSSARY.md`, this file wins
   and the glossary is corrected.
3. **`CLAUDE.md`** (repo root, loaded every session) — *how* to build, not what: the five
   non-negotiable MAL-compliance guardrails, the tech stack, the package layout, the Conventions,
   and Setup/secrets. Its `## Where to read` table is the index into `SPECS.md`, with a grep anchor
   per section.

`GLOSSARY.md` and `SPECS.md` were one file until 2026-11-08 and are kept in step by
`__tests__/specsPointers.test.ts`, which fails if a `SPECS.md` heading is reworded out from under a
pointer.

## There is no `docs/adr/`, and none should be created

**This is the one place this repo diverges from the skills' default layout, and it is deliberate.**
Do not create `docs/adr/`, do not offer to, and do not read the absence as a gap. Architectural
decisions here already have four homes, each load-bearing:

- **`prd/N-name.md`** — what an unlanded step *is* and why: the decisions, the constraints, the edge
  cases, the explicitly-out-of-scope. A PRD is deleted once its last *check* clears.
- **The commit message** — where a decision's reasoning lives once the step lands. This is a
  standing rule, not a habit: `SPECS.md`'s own header says a new decision *replaces* the old wording
  outright, and how a rule came to be belongs in the commit that changed it. That rule is why
  `CLAUDE.md` could be halved at all.
- **`DESIGN.md`** — every design decision, each stated as the thing that could have gone the other
  way, plus the measurement that settled it.
- **`build_plan.md`'s "Standing lessons"** — the handful learned the expensive way, kept because
  each one cost something.

An ADR file would be a fifth home for the same content, read by nobody, drifting from the four that
are. If an ADR-shaped decision comes up, write it where the list above says and say so.

## Use the glossary's vocabulary

When your output names a domain concept — an issue title, a refactor proposal, a hypothesis, a test
name — use the term as `GLOSSARY.md` defines it, and don't drift to a synonym it avoids. Three pairs
this repo distinguishes on purpose, and conflating any of them is a real error:

- **`WATCHED` is one word in two namespaces**: a `watch_state` on a `series_entries` row, and a
  derived status on a series. Two headwords, not one definition stretched over both.
- **"Part-way through" vs "Watched X/Y"**: the bucket name (no series attached, so no numbers) vs
  the per-series wording (the real counts). Not two names for one thing.
- **`kind` names two unrelated things in code**: an entry's season-or-movie
  (`series_entries.kind`, stored, check-constrained to `'TV_SEASON' | 'MOVIE'`) and the discriminant
  of the six-status union in `src/domain/seriesStatus.ts`, which is never stored at all. **Unlike
  the `WATCHED` pair, this is not one concept in two scopes** — the two share a field name and
  nothing else, which is why `GLOSSARY.md` declares it in the header rather than as a headword. The
  sharpest form sits a dozen-odd lines apart in one file: the status union opens `{ kind: 'PLAN' }` at
  `seriesStatus.ts`:15, and `EntryStatusInput` in the same module has a `kind` that is an
  `EntryKind`. In prose, *kind* means
  the entry's — see the glossary's **Half** entry.

**And one measurement trap that belongs with the third pair, so the next round to count literals
knows what it is counting.** `ManualStatus` and the status union share their *values*, not only the
word: four of `ManualStatus`'s five strings — `PLAN`, `CURRENTLY_WATCHING`, `DROPPED`,
`WATCHED_FORGOT` — are character-identical to four of the status union's six, because a manual
status *becomes* the series status. (`NONE` is the fifth and is not a status at all; `WATCHED` and
`WATCHED_PARTIAL` are the two derived ones.) So a grep for `'DROPPED'` cannot tell a stored override
from a derived status, and a count of such literals measures nothing on its own. The relationship
itself is deliberate and is owned by `SPECS.md`'s status-derivation table, not by this file.

If a concept you need isn't in the glossary, that is a signal either way: you may be inventing
language the project doesn't use, or you may have found a real gap. Note it; don't quietly coin a
term.

## Where the "why" lives in code

`CLAUDE.md`'s first Convention: **every non-trivial function carries a short comment saying what it
does and why it exists.** That is not style here — the app was rewritten from Kotlin specifically so
its owner could read and explain it, and the comments are what make that true. Reading a repository
file top to bottom should explain its purpose without asking. Don't strip these, and add them to
anything you write.
