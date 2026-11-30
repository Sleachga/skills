---
tags: [skill-creator]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

ok SHOP-212 is done on this branch, can you open the PR for it? heads up there's no remote on this box (it's a scratch clone) so just leave the title + description in PR_BODY.md at the repo root and tell me if it's good to go to review.

ticket for reference:

SHOP-212: Check wallet balance before reserving inventory

Today we reserve stock first and only then find out the customer can't pay, so people who can't afford an order briefly hold stock other customers could have bought.

Acceptance criteria
1. The balance check runs before any inventory is reserved. A customer who cannot pay never holds stock.
2. A customer whose balance does not cover the order total plus the platform fee gets the error "Insufficient balance".
3. A `checkout_blocked` analytics event is recorded with the shortfall in cents.
4. The fee itself does not change: 2.5% of the order total, rounded to the nearest cent.
