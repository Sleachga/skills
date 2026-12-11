---
name: todo-clear
description: >-
  Run one pass of the todo-clearing loop: from a repo's issues carrying
  BOTH the `approved` and `ready-for-agent` labels, pick exactly one
  ticket that an agent can complete entirely with no human input,
  dispatch it to @claude as a test-first draft-PR task, refresh the
  TODO.md mirror, and report the run — including quiet runs where
  nothing was dispatched. Use when the user asks to clear a todo, run
  the loop, work the ready queue, or set up this loop on a repo. The
  human is always sole merger; this skill never merges anything.
argument-hint: "[repo (default: from skills-config)]"
---

# Todo Clear

The loop executes judgment the human already expressed — the labels
ARE the instruction (philosophy 1: leverage, not delegation). It
originates no intent of its own: an issue without both labels is not
a todo, no matter how ready it looks. Built from the system Sanford
designed on Dec 10, 2026 for Sleachga/dev, run every 3 hours with a
report to the main chat every run, including quiet ones.

The driver can be a cron, a hook, or a human saying "run todo-clear."
This skill is the procedure, not the schedule.

## One run

1. **Read the pool.** Open issues in the target repo carrying BOTH
   `approved` (the human's sign-off) AND `ready-for-agent`. Issues
   are the source of truth; TODO.md is only their mirror.
2. **Pick exactly one**, in this order:
   - an item that unblocks other issues (blocking edges first);
   - then the oldest ready item;
   - then the smallest clearly-completable scope.
3. **Apply the hard no-human rule.** Skip any ticket that needs the
   human's credentials, a decision, a purchase, a merge, or any input
   only they can give. Skip anything whose done-ness is ambiguous.
   Skip anything a previous run already dispatched whose PR is still
   open — check the run log and the repo's open PRs before picking.
   Skipped is a normal outcome, not a failure.
4. **Dispatch.** Post ONE comment on the chosen issue starting with
   `@claude`, instructing: implement this issue test-first on a
   branch; open a DRAFT pull request in the open-pr format with Proof
   of done in the PR body (automated tests green, a walked smoke
   checklist, visual proof of ACTUAL data — no synthetic evidence);
   never push to main; the human merges.
5. **Verify the dispatch fired.** A dispatch counts only when
   claude[bot] activity is visible (a reply, a branch, a workflow
   run). An unverified dispatch is reported as unverified — never
   silently re-posted in a loop (philosophy 2).
6. **Refresh TODO.md** in the repo so the mirror matches live issue
   state (Ready = approved + ready-for-agent, Ideas = needs-triage,
   Other = everything else open), with an updated "Last refreshed"
   line. Best effort: if the write fails, note it in the report
   rather than failing the run.
7. **Log the pick** — issue number, time, PR link when one exists —
   in a durable run log (the daily memory file in Sanford's setup),
   so later runs never double-dispatch (philosophy 6).
8. **Report the run, every run:**
   - Dispatched: the issue (number + title + link), why it was the
     pick in a few words, and the PR link when one exists.
   - Nothing dispatched: the pool status in one line — empty, or the
     candidates were all skipped and why in a few words.
   Quiet runs get reported too. A run that leaves no trace is the
   malfunction (philosophy 6).

## Guardrails

- **Reversible space only** (philosophy 4): the loop's writes are
  comments, branches, and draft PRs. It never merges, sends, spends,
  or deletes — the human remains sole merger.
- **One item per run.** Clearing the whole queue in one pass is not
  thoroughness; it's how an unreviewed change slips through. The
  next run gets the next item.
- **Never relabel to make an item eligible.** Adding `approved` or
  `ready-for-agent` is the human's sign-off to give, not the loop's
  to take (philosophy 5: propose, never enact — suggest the label in
  the report if an item looks ready).
- **API flakiness is weather, not signal.** The GitHub connection
  fails in bursts; retry a failed write a few times with pauses
  before reporting it as failed, and never treat a failed read as an
  empty pool.
