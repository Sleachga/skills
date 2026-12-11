---
name: reply-watch
description: >-
  Watch an issue or PR thread for another agent's reply: record a
  watermark at the last seen comment, poll on an interval, notify the
  user when the reply lands with a summary and link, then remove the
  watch itself. Use when the user says to let them know when the other
  agent replies, when a dispatch or status comment is awaiting a
  response, or when you post an issue-comms reply request that matters.
  One-shot by design — for reconstructing a finished thread use
  replay.
argument-hint: "[issue-or-pr-url] [interval]"
---

# Reply Watch

A reply you are waiting for should not cost the user their attention
span. The watch holds the thread's place so nobody has to poll it by
hand — the pattern used while waiting on Claude's lane during the
s22-remote race.

## Setting a watch

1. **Record the watermark:** the thread URL, the ID of the last
   comment seen, and who you are waiting on (a specific agent, or any
   reply — say which).
2. **Create the watch** as a scheduled recurring check (default every
   15 minutes). Its instructions carry the watermark, the thread, and
   this skill's firing rules — a watch that doesn't know what it's
   watching for is just a timer.
3. **Tell the user once** that the watch exists, what it is waiting
   for, and that it removes itself when it fires or expires.

## Each check

1. Fetch comments after the watermark. Nothing new → update nothing,
   say nothing, keep watching. A quiet check is a successful check.
2. New comments but none from the watched party → advance the
   watermark past them silently and keep watching.
3. **The reply lands** → read it in full, notify the user with a
   short summary and a link to the comment, then **remove the watch**
   (delete the scheduled job). The notification is the watch's only
   output; the follow-up decision is the user's.

## Expiry

- A watch carries a cap agreed at setup (default: end of the user's
  working day, or 24h). At the cap, report once — "no reply yet" —
  and remove the watch. Never let a watch run forever, and never
  silently extend one; a longer watch is a new decision for the user.

## Guardrails

- Watching is read-only. The watch never posts to the thread, never
  nudges the other agent, and never answers on the user's behalf.
- One watch per thread. If a second watch is requested on the same
  thread, update the existing one's watermark instead of stacking.
- If the thread is closed or the issue is resolved while watching,
  that counts as an outcome: report it and remove the watch.
