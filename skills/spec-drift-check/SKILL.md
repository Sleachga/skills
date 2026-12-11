---
name: spec-drift-check
description: >-
  Before judging another agent's output, compare the spec each side
  actually built against and classify every difference: output that
  follows its own spec is spec drift (a human re-sync decision), only
  output that violates its own spec is a defect. Use when a parallel
  agent's deliverable looks wrong or diverges from the plan, when
  reviewing another lane's PR in a race, or when two implementations
  of "the same" task disagree. Run this before filing defects against
  another agent's work.
argument-hint: "[pr-or-deliverable] [spec-source]"
---

# Spec Drift Check

Two agents can both build exactly what they were told and still
produce incompatible work — because they were told different things.
Judging one agent's output against the other agent's spec manufactures
defects that don't exist and misses the real problem: the specs split.

From the s22-remote race: Claude's lane flagged that it had built
against plan v2 while Rex built v1 — a Dart daemon with loopback API,
Android + web only, relay-based triggering, todo-first flow, versus
v1's SSH/CLI contract and feature modules. Every one of those
differences was spec, not defect, and naming that early is what made
the synthesis possible.

## Procedure

1. **Identify each side's spec.** The actual document or issue text
   each agent was dispatched with — including version, and the text as
   it stood at dispatch time, not as it reads now. Quote the source;
   if a side's spec can't be produced, that absence is itself the
   first finding.
2. **Diff the specs first.** List every point where the two specs
   prescribe different behavior, architecture, or scope. This list
   exists before anyone looks at code.
3. **Classify each output difference:**
   - **Drift** — the output follows its own spec; the difference is
     fully explained by the spec diff.
   - **Defect** — the output violates the spec its own builder was
     given.
   - **Unexplained** — the output matches neither spec. Investigate
     before classifying; unexplained is a holding state, not a
     verdict.
4. **Report the two lists separately.** Defects go to the builder as
   ordinary fix requests. Drift goes to the user as a re-sync
   decision: which spec governs from here, and what happens to the
   work built on the other one.

## Guardrails

- Never send a drift difference to the other agent as a bug. It tells
  them their correct work is wrong and burns the round-trip
  discovering the specs split.
- Never silently re-baseline: quietly rebuilding your side against the
  other agent's spec, or editing the shared spec to match your
  output, enacts a re-sync only the user can decide (philosophy 5 —
  propose, never enact). Propose the re-sync, with the drift list as
  evidence, and wait.
- The check compares specs, not quality. An output can be drift-free
  and still bad; that judgment belongs to review, with both agents
  held to the same spec.
