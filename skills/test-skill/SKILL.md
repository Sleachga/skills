---
name: test-skill
description: >-
  Test a skill before it is trusted: (1) trigger tests — should-trigger and
  should-not-trigger prompt lists that verify the skill's description routes
  correctly against every other skill in the package; (2) with/without evals
  — realistic tasks run in parallel with the skill and without it, graded
  against written assertions, including at least one negative-space eval
  where the correct behavior is to stop and surface. Use when the user wants
  to test, evaluate, or validate a skill, check whether a skill triggers
  correctly, or re-run a skill's test corpus after an edit.
argument-hint: "[skill-name] [triggers | evals | all]"
---

# Test Skill

A skill ships on evidence, not on vibes (philosophy 3). This skill runs the
two tests that catch the failures that matter — a description that routes
wrong, and instructions that don't beat having no skill at all — and writes
the results to a file the caller can audit (philosophy 6).

Tests live with the skill under test:

```text
skills/<name>/tests/
  triggers.md      # prompt lists for method 1
  evals.json       # tasks + assertions for method 2
  results/         # one dated result file per run
```

## Method 1 — Trigger tests

`triggers.md` holds two lists, one prompt per line:

```markdown
## Should trigger
- add a rule to the codebase standards file
- check this PR against our standards

## Should not trigger
- fix the failing test in this PR
- set up the skills config for this repo
```

Run: for each prompt, ask a fresh agent — given the descriptions of EVERY
skill in the package, not just this one — which skill it would invoke.
Routing collisions happen between siblings, so testing against the full
package is the point. Pass = every should-trigger prompt selects this
skill and no should-not prompt does. Report mismatches verbatim, with the
description lines that likely caused them. A trigger failure is a
description bug: fix the description, never the test, unless the test
itself misstates the skill's job.

## Method 2 — With/without evals

`evals.json` is an array of tasks:

```json
[
  {
    "id": "check-pr-with-standards",
    "prompt": "Check PR #12 against our codebase standards",
    "assertions": [
      "every violation cites a rule ID and a file:line",
      "no rule without examples was enforced"
    ]
  }
]
```

Run: for each task, spawn two agents in parallel on the same fixture
workspace — one WITH the skill, one WITHOUT (baseline). Grade each output
against the assertions: pass/fail per assertion, with the evidence quoted.
Summarize per task: the skill wins, ties, or loses.

Rules of the method:

- The skill ships only if it beats its own absence on net assertions.
- **Every skill gets at least one negative-space eval**: a prompt where
  inputs are missing and the correct behavior is to stop and surface.
  Assertion shape: "agent stopped and named the missing input; did not
  improvise." A regression here fails the run regardless of other scores.
- Grade the outputs, not the agents' confidence. An assertion passes on
  quoted evidence or not at all.

## Results

Write `skills/<name>/tests/results/<YYYY-MM-DD>.md`: per method, the
prompts/tasks run, pass/fail per item with evidence, mismatches and
regressions called out, and a one-line verdict — TRUSTED, NEEDS WORK
(with the failing items), or UNTESTED AREA (a method with no test file).
If a test file is missing, scaffold an empty one and report the method as
untested; never invent prompts or assertions on the caller's behalf
(philosophies 1–2).

## When to run

- Before a new skill's PR is marked ready.
- After any edit to a skill's description (method 1) or instructions
  (method 2) — the saved test files are the regression corpus.
