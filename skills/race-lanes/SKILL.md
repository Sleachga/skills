---
name: race-lanes
description: >-
  Set up two or more agents building the same task in parallel lanes
  in one repo — separate folder and branch per lane, a competition
  notice posted to the shared issue, agreed judging criteria, and a
  synthesis step at the end. Use when the user wants agents to race or
  compete on a build, run a lane alongside another agent's work, or
  compare independent implementations of the same spec before choosing
  one. Not for ordinary parallel subtasks that don't overlap — those
  are just delegation.
argument-hint: "[issue-or-task] [lane-names]"
---

# Race Lanes

A race buys an independent second implementation of the same spec.
It only works if the lanes are truly independent and the judging is
agreed before anyone builds — otherwise you get two half-products and
an argument. The pattern below is the s22-remote race (Dec 10,
Sleachga/dev issue #3): Rex lane in `experiments/s22-remote-rex/` on
`rex/s22-remote-race`, Claude lane in its own folder on
`claude/s22-remote-race`, one shared issue as the coordination point.

## Setup

1. **Confirm the dispatch.** A lane is a build. Starting one needs the
   user's explicit go-ahead, naming the task, the lanes, and who
   judges. Never start a race as a side effect of another task.
2. **Freeze the spec.** Both lanes build against the same written
   spec, linked in the issue. If a lane later turns out to have built
   against a different version, that is spec drift
   (spec-drift-check), discovered at judging — freeze prevents it.
3. **Assign lanes.** Same repo; one folder and one branch per lane,
   named for the lane (`experiments/<project>-<lane>/`,
   `<lane>/<project>-race`). A lane writes only inside its own folder
   and branch — no exceptions, including "just fixing" shared files.
4. **Post the competition notice** in the shared issue: the lanes,
   their folders/branches, the frozen spec link, the judging criteria,
   and the coordination rule — status via issue-comms, disputes via
   fact-settle. The other agent learns the terms from the issue, not
   from being told secondhand.

## Judging criteria (agreed in the notice)

- Slices complete against the frozen spec.
- Tests actually run — command and result, not tests merely written.
- Proof in the PR: real output, walked checklist, actual data
  (philosophy 3).
- Contract and constraint compliance (e.g. security rules in the spec).

## Running and synthesis

- Lanes report milestones with issue-comms. Neither lane reviews,
  edits, or merges the other's work mid-race.
- A shared fact both lanes depend on gets disputed → fact-settle
  pauses the dependent work until it is settled in-thread.
- At the end, the judge (the user, or an agent the user names)
  picks the shipping base. The synthesis may salvage pieces from the
  other lane — as new work on the winning branch, never by merging
  lane branches blindly.
- Lane branches and folders are left untouched after judging until
  the user rules on cleanup. In the s22-remote race both lanes and
  the losing draft PR stayed in place on exactly that rule.

## Guardrails

- Reversible space only (philosophy 4): lanes produce branches and
  draft PRs. Nobody merges a lane; the user is sole merger.
- A lane that discovers the spec is ambiguous stops and surfaces in
  the issue (philosophy 2) rather than improvising its own reading —
  silent divergence is how you get spec drift with extra steps.
- The race result is a proposal to the user, never self-enacted:
  shipping the winner still needs the user's word (philosophy 5).
