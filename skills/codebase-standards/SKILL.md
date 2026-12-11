---
name: codebase-standards
description: >-
  Maintain a repo's codebase standards rules file and check PRs against it.
  Standards live in docs/agents/codebase-standards.md as rules with mandatory
  good/bad examples — the caller edits the file to change what is enforced;
  PR checks (open-pr, review-until-clean, or standalone) verify the diff
  against every active rule and report violations with proof. Use when the
  user wants to set up codebase standards, add or change a rule, or check a
  PR against the standards.
argument-hint: "[scaffold | check <pr-url-or-number> | add-rule]"
---

# Codebase Standards

Standards are the caller's pre-committed judgment, written down. This skill
never invents a standard: it scaffolds the file, formats the caller's rules
into it, and checks PRs against what is written there. (Philosophies 1–2:
leverage, stop and surface.)

## The rules file

- Path: `docs/agents/codebase-standards.md` in the target repo
  (overridable via `docs/agents/skills-config.md`, see the setup-config
  skill).
- The file is the interface. Editing it — directly, or by asking the caller
  of this skill to add/amend/remove a rule — is how standards change. The
  skill's own text never hardcodes a rule.
- A rule is only enforceable when it carries examples. A rule without a
  good AND a bad example is marked `status: draft` and checks skip it:
  a standard that can't be shown can't be enforced (philosophy 3).

### Rule format

```markdown
## STD-001 — No default exports in app code
- status: active
- applies-to: src/**, apps/**

Rule: Modules export named bindings only; the entry-point file of a
package is the one exception.

Why: Default exports rename silently at import sites, which breaks
search and makes refactors guesswork.

Good:
\`\`\`ts
export function buildTrigger() { /* ... */ }
\`\`\`

Bad:
\`\`\`ts
export default function buildTrigger() { /* ... */ }
\`\`\`
```

## Operations

### scaffold

If the rules file does not exist, create it with the format above and two
clearly-labeled EXAMPLE rules (marked `status: draft` and headed
"EXAMPLE — replace with your own") so the caller sees the shape. Never
present the examples as real standards.

### check <pr>

1. Read the rules file. If it is missing, report "no standards file —
   check skipped" and offer scaffold. Do not fall back to generic advice.
2. Get the PR diff.
3. For each `active` rule whose `applies-to` globs match a changed file,
   check the diff against the rule and its examples.
4. Report per rule: PASS, or VIOLATION with proof — rule ID, file:line,
   the offending snippet, and which example it matches. Unproven
   suspicions are reported as notes, never violations.
5. End with a one-line verdict: clean, or N violations across M rules.

### add-rule / amend / remove

- Draft the rule in the format above; if the caller has no examples yet,
  write it as `status: draft` and say what examples would activate it.
- Show the exact diff to the rules file before writing it.
- IDs are sequential (STD-001, STD-002, …) and never reused after removal.

## Integration

- **open-pr** runs `check` on the PR it just opened and includes the
  verdict in the Proof of done section.
- **review-until-clean** treats a standards VIOLATION with proof as a
  proven finding; draft rules and unproven notes never block.
- Standards changes themselves ship as PRs like everything else — the
  caller is sole merger (philosophy 4).
