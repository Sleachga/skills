---
name: proof-gate
description: >-
  Gate a merge on evidence, not claims: define which test suites must
  actually EXECUTE against the real dependency (zero skips tolerated),
  verify the proof the PR carries instead of trusting the builder's
  summary, make the merge call, then verify the deploy actually landed.
  Use when the user asks to merge a PR, asks whether a PR is safe or
  ready to merge, sets a merge rule for a repo, or after a change
  shipped broken despite green-looking tests. Unit/widget tests and a
  clean analyze are never sufficient for a change that touches a
  real-system boundary.
argument-hint: "[pr-url-or-number]"
---

# Proof Gate

The rule, set by Sanford on Dec 10 after three on-device failures in
one night: **no merge without the integration tests actually executing
— not skipping — and a real device smoke.** Green-looking is not
green. A suite that skips its hard tests proves nothing, and a
builder's "tests pass" is a claim, not evidence (philosophy 3: done
means shown — and symmetric: the gate proves failure the same way,
with output, not vibes).

## 1. Define the gate for the change

Before any merge decision, state the gate in the PR or the shared
thread — which evidence this specific change must produce:

- **Boundary suites must execute against the real dependency.** If
  the change touches SSH, a database, a device, a network service —
  the suite that covers it runs against the real thing (a real sshd,
  the real device), not a fixture that can silently skip.
- **Zero skips tolerated** in boundary suites. A skip is a gate
  failure, not a pass with an asterisk.
- **The CI workflow enforces it mechanically**: it fails itself if
  any boundary test skips, so the gate does not depend on a human
  remembering to check. (The s22-remote integration workflow greps
  its own test output for skips and goes red.)
- **A walked smoke on the real target** when the change is
  user-facing: the actual flow, on the actual device, performed and
  recorded — not inferred from unit tests.

Unit/widget tests plus a clean analyze are the floor for pure-logic
changes. The moment a change crosses a real-system boundary, they are
not the gate.

## 2. Verify the evidence

Read the proof, don't relay it:

1. Open the actual CI/integration run. Confirm the boundary suites
   **ran** — test counts present, zero skipped — don't accept the
   PR description's word for it.
2. Check the PR's Proof of done: tests green with execution proof,
   the walked smoke checklist, screenshots or output showing ACTUAL
   data (production-shaped, real system), never synthetic fixtures
   dressed up as results.
3. Anything unproven is reported as unproven. Suspicion without
   output is a note, never a gate failure — and a claim without
   output is a note, never a pass (philosophy 3, symmetric).

## 3. Decide

- Gate green on verified evidence → merge (or tell the user it's
  clear to merge, per who holds merge rights — philosophy 4).
- Gate red or evidence missing → do not merge. State exactly which
  item failed or is absent and what would satisfy it (philosophy 2).
  A gate failure is a finding about the evidence, not a verdict on
  the builder.

## 4. Verify the deploy landed

Merge is not done. After the merge, confirm the change reached the
world:

- The artifact shipped: e.g. the APK build ran and distributed to
  testers; the release/tag exists.
- The target reports the new state: e.g. the S22 server answered
  `s22ci version` with the new version (0.0.3) after its auto-deploy
  flipped — checked live, not assumed from the merge.
- If the deploy didn't land, say so in the same thread the merge was
  announced in. A merged-but-not-deployed change reported as "done"
  is how the next failure gets misdiagnosed.

## The gate working — Dec 11, s22-remote

- **Caught a real bug:** PR #17's integration run executed the door
  enrollment end-to-end against a real sshd and its core leg FAILED
  pre-merge — the e2e had caught the production decode bug (the
  client reading a `BytesBuilder` with `.toString()` instead of
  decoding it). The builder's own suites were green; only the
  executing boundary suite saw it. That is the gate doing its job.
- **Cleared a merge:** the fix (PR #23) merged only after integration
  run 48726209645 went green on both legs — server 71 tests, core
  188 tests, real sshd, **0 skips** — and post-merge the APK
  distributed and the server reported 0.0.3 live.
