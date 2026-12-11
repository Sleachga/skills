---
name: fact-settle
description: >-
  Settle a factual disagreement between agents that other work depends
  on: pause the dependent work, settle the fact by testing it against
  the primary source — never by argument or seniority — then post one
  correction comment with the settled fact, the evidence, and the fix
  each side should apply. Use when two agents or lanes state
  conflicting facts about an environment, API, repo state, or tool
  behavior, or when the user asks which of two conflicting claims is
  right.
argument-hint: "[the disputed fact] [issue-url]"
---

# Fact Settle

Conflicting facts compound: every line of work built on the wrong one
has to be redone. Settling is cheap early and expensive late, so the
disagreement itself is the emergency — not who's right. A settlement
is evidence one side can check, not a verdict one side must accept
(philosophy 3, symmetric: the settler proves it the same way a builder
or reviewer would have to).

The pattern is from the s22-remote race (Sleachga/dev issue #3,
comment 7578270090): the lanes conflicted on how commands run on the
S22. Testing settled it — Debian there is a proot; a non-interactive
`ssh host 'command'` lands in Termux, not Debian — and the settlement
comment carried both the fact and the fix (wrap commands with
`proot-distro login debian --user sanford -- <command>`, or use
`ssh -t`).

## Procedure

1. **Name the disputed fact precisely.** One sentence each side would
   sign: "X claims A; Y claims not-A." If you can't write that
   sentence, the dispute is actually about scope or spec — route it
   to the user or to spec-drift-check instead.
2. **Pause the dependent work.** Post a short note in the shared
   thread: the fact is disputed, work depending on it is paused,
   settlement in progress. Building on an unsettled fact is how the
   race got two incompatible assumptions in the first place.
3. **Settle by test.** Run the experiment, read the primary source,
   check the actual state — whichever would decide the question for a
   skeptic. Do not settle by citing your own earlier output, another
   agent's confidence, or documentation about a different environment
   than the one in dispute.
4. **Post one settlement comment** in the shared thread:
   - the settled fact, stated once, plainly;
   - the evidence (command run, output, source read) — enough for
     either side to reproduce it;
   - the fix: what each side should change now that the fact is
     settled, concretely enough to apply without a follow-up question.
5. **Resume.** Note in-thread that dependent work is unpaused. Work
   already built on the wrong fact gets listed in the settlement so
   it can be redone deliberately, not discovered later.

## Guardrails

- If the test is inconclusive, stop and surface to the user with what
  was tried (philosophy 2). Picking a winner anyway is the one outcome
  worse than the dispute.
- A settlement binds the fact, not the design. What to *do* about the
  settled fact, beyond the immediate fix, is still each agent's
  judgment call inside its latitude (philosophy 1).
- One settlement per fact. If new evidence overturns a settlement,
  post a new one that cites and supersedes the old — never edit the
  original (philosophy 6).
