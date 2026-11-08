# Issue tracker: none — the work list is `build_plan.md`

Written by hand (build_plan.md plan 2, 2026-11-08) rather than by `setup-matt-pocock-skills`, which
is not installed. It follows that skill's template, but **none of the four tracker options it offers
is the right answer for this repo**, so this file records the fifth: there is no issue tracker, and
none should be created.

**Do not create GitHub issues.** The repo has a GitHub remote
(`github.com/amith372/AnimeTracker`), and its Issues tab is unused by choice — one developer, one
machine. `gh` is not installed on this machine either, so the `gh issue create` path the skills
assume would fail rather than quietly do the wrong thing.

**Do not create `.scratch/`.** It does not exist here, and the local-markdown convention would be a
second work list competing with the one below.

## Where work is tracked instead

- **`build_plan.md`** (repo root) — **the work list.** Told "continue", a session reads it whole,
  takes the first step not marked done, builds **only** that step, ends with the check that step
  names, and stops. It holds only unbuilt work plus the debts finished steps handed forward; a step
  that lands is compressed to one line with its date the same day.
- **`prd/N-name.md`** — **what a step is and why.** Read on demand, never auto-loaded: problem,
  success criteria, scope in *and explicitly out*, constraints, edge cases, open questions, and a
  step-by-step plan. **On any conflict with `build_plan.md`, the PRD wins** and the plan is
  corrected. A PRD is deleted when its last *check* clears — not when its last step lands.

## The contract, which is narrower than most of these skills assume

Three rules from `CLAUDE.md`, and they are what make the "no tracker" answer work:

1. **One step, one check, stop.** Not a queue drained in parallel, and not an integration branch.
   Anything that fans implementer agents across worktrees is the wrong shape for this repo.
2. **Any feature or setup change `build_plan.md` and the PRDs don't already describe starts with a
   PRD, signed off before any code.** A fix, or a step the plan already names, needs no PRD.
3. **Every step ends with a check the user runs** — written as what to open or press and what
   failure looks like, put in both the message and the commit — **and nothing is pushed until they
   confirm it.** An agent verifying its own work only proves the code does what the agent thought.

## Publishing, fetching, and wayfinding

- *"Publish to the issue tracker"* → there is nowhere to publish. Put the work in `build_plan.md` as
  a step (or a PRD under `prd/` if it needs one) and ask for sign-off.
- *"Fetch the relevant ticket"* → read the named step in `build_plan.md`, then its PRD if it has
  one. **Read the PRD, not just the plan**: `build_plan.md`'s own standing lesson records a step it
  called blocked outright that its PRD said was buildable all along.
- **Wayfinding / map-and-children operations have no home here** and should not be scaffolded. The
  `build_plan.md` + PRD pair is the map; its "What is still owed" section is the fog.

## Committing and pushing

Ask before both. Commits are not automatic, `origin/master` sits well behind `HEAD`, and push
permission in this project is granted per-occasion rather than standing. Commit messages end with
the attribution line the session is given.
