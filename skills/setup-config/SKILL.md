---
name: setup-config
description: >
  Configure the sleachga-skills system for a repo: record the settings the
  loops and skills read — tracker repo, TODO.md store location, the label
  set, loop cadence, dispatch and proof rules — in
  docs/agents/skills-config.md, create any missing labels, and scaffold
  TODO.md from the open issues. Use when setting the package up in a new
  repo, or when the user wants to tweak, change, or review the system
  settings.
---

# Setup Config

This package is a system: **skills** do the work, **loops** run them on a
cadence, and a **shared store** (GitHub issues + a `TODO.md` view) holds
what is next. This skill writes the one config every piece reads, so
changing how the system behaves means editing one file — not hunting
through every skill and loop.

## The settings

Record these in `docs/agents/skills-config.md` in the target repo:

- **Tracker repo** — where issues live (e.g. `Sleachga/dev`).
- **TODO store** — path of the tracked todo file (default `TODO.md` at the
  tracker repo root). It mirrors the issues, one line per item, each
  linking to its issue; loops refresh it as state changes.
- **Labels** — `needs-triage`, `needs-info`, `ready-for-agent`,
  `ready-for-human`, `approved`. `approved` is the human's sign-off;
  `approved` + `ready-for-agent` together are the loop's go signal.
- **Loop** — the todo-clear loop: on/off, cadence (default every 3 hours),
  and its hard rule: only tickets that can be completed completely with
  **no human needed**.
- **Dispatch** — how work fires (default: `@claude` comment via the Claude
  workflow). Note whether the workflow file and the
  `CLAUDE_CODE_OAUTH_TOKEN` secret are present.
- **Rules** — sole merger (the human merges everything; loops and skills
  never merge), proof of done required in every PR body (real output, no
  synthetic evidence), PRs opened with the `open-pr` skill.

## Run it

1. Read any existing `docs/agents/skills-config.md`. Ask only about
   settings that are missing or that the user wants changed — one topic at
   a time, with a recommended default for each.
2. Show the config diff before writing it. Write on approval.
3. Create any missing labels from the set above (match the tracker repo's
   existing colors when copying the set to a new repo).
4. Scaffold `TODO.md` if absent: group open issues under Ready
   (approved + ready-for-agent), Ideas (needs-triage), and Other open,
   each as a checkbox line linking to the issue.
5. Report what was written, what was created, and what is still missing
   (e.g. the dispatch secret, which only the human can add).

## Tweaking

Re-run this skill and change one setting at a time. Anything that reads
the config — the todo-clear loop, add-to-board, idea-grabber, open-pr,
review-until-clean — picks the change up from the file; never restate a
setting inside another skill when it belongs here.
