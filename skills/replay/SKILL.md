---
name: replay
description: >-
  Reconstruct a multi-agent interaction after the fact from the written
  record — issue comments, commits, PRs, chat transcripts, watch logs —
  and produce a sourced timeline: who knew what when, where specs or
  facts diverged, and which decisions were made on stale information.
  Use when the user asks what happened between agents, wants a race or
  collaboration debriefed, or asks to turn a past interaction into
  lessons or new skills. Not for live monitoring — use reply-watch for
  that.
argument-hint: "[issue-or-pr-url | thread reference]"
---

# Replay

A replay is an audit artifact, not a retelling (philosophy 6: always
leave a trace). It is built only from records that still exist —
comments, commits, logs — never from an agent's memory of the session.
Where the record has a gap, the replay says so; a gap is a finding,
not something to narrate over.

Born from the s22-remote race debrief: issue #3's comment thread, the
two lane branches, and the chat record were enough to reconstruct the
whole interaction — and the reconstruction is what produced this
package's multi-agent skills.

## Sources, in order of authority

1. The issue/PR thread the work was coordinated through (comment IDs
   and timestamps are the spine).
2. Commits and PRs on the branches the thread names.
3. Watch logs, CI runs, and other machine records with timestamps.
4. Chat transcripts — context and intent, never proof of what an
   agent's code did.

## Procedure

1. **Bound the interaction.** Name the thread, the agents, and the
   time window. If the user can't point at a thread, stop and surface
   — a replay without a record is fiction (philosophy 2).
2. **Pull the record whole.** Read every comment on the thread in
   order, then the commits/PRs each comment references. Do not sample.
3. **Build the timeline.** One row per event: timestamp, actor, what
   changed, citation (comment ID, commit SHA, or log line). Load-
   bearing claims are quoted, not paraphrased.
4. **Mark knowledge states.** At each decision point, note what the
   deciding agent could have known from the record at that moment.
   Decisions made on stale or missing information get flagged as
   such — that is usually where the lesson lives.
5. **Mark divergences.** Every point where the agents' specs, facts,
   or assumptions split (see spec-drift-check and fact-settle), and
   how — or whether — each split was resolved.
6. **Write the replay** to a file the user can audit: timeline first,
   then divergences, then open questions the record cannot answer.

## Guardrails

- Never fill a gap from plausibility. "The record does not show X"
  is a valid and useful line.
- A participant's own summary of their work is a claim in the record,
  not a fact — check it against commits and test output where the
  replay relies on it (philosophy 3).
- The replay reports; it does not re-judge the work. Verdicts about
  which lane or agent was right belong to the user, or to the
  judging step of race-lanes.
