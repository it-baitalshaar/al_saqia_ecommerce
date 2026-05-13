---
description: Verify current work aligns with the plan. Use before starting a task or after completing one to confirm plan compliance.
user_invocable: true
---

# Plan Check

Verify that current or proposed work aligns with the plan documents.

## Instructions

1. Identify what task is being checked (from user input or current todo state).
2. Read the relevant files:
   - `PLAN.md` — is this task listed and in the current phase?
   - `DECISIONS.md` — does the approach follow architectural decisions?
   - `PROJECT_CONTEXT.md` — does it match the documented schema/routes/flows?
   - `CLAUDE.md` — does it follow project rules?
3. Check for:
   - **Scope creep** — work beyond what the task requires
   - **Missing plan coverage** — task has no backing in PLAN.md
   - **Architecture violations** — approach contradicts an ADR
   - **Phase violation** — implementing something from a later phase
4. Report findings clearly.

## Output Format

```
## Plan Check: [task name]

**Phase:** [which phase this belongs to]
**PLAN.md ref:** [task number(s)]
**In scope:** YES / NO / PARTIAL

### Findings
- [PASS/WARN/BLOCK] [finding]

### Recommendation
[what to do]
```

## Rules

- If something isn't in the plan, it doesn't get built without user approval.
- If the plan is ambiguous, flag it rather than assuming.
- Always reference specific PLAN.md task numbers and ADR numbers.
