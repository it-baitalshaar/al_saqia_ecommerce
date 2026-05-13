---
description: Pre-commit checklist. Run before committing to verify code quality, plan compliance, and governance file updates.
user_invocable: true
---

# Pre-Commit Check

Run this before committing to verify everything is in order.

## Checklist

### 1. Code Quality
- [ ] TypeScript compiles without errors (`pnpm build`)
- [ ] No `any` types introduced
- [ ] No `console.log` in production code
- [ ] Max function: 50 lines, max file: 300 lines
- [ ] All imports use `@/` alias, correct import order
- [ ] shadcn/ui components used over raw HTML elements
- [ ] Prices in cents (Int), displayed with `formatCurrency()`

### 2. Plan Compliance
- [ ] Changes align with a specific PLAN.md task
- [ ] No features from future phases
- [ ] Architecture rules followed (CLAUDE.md)
- [ ] ADRs in DECISIONS.md respected
- [ ] No hardcoded values that should come from config or DB

### 3. Security
- [ ] No secrets in code or committed files
- [ ] No sensitive data exposed in API responses
- [ ] All user inputs validated with Zod
- [ ] Auth middleware present on protected routes
- [ ] Admin routes check `role === "ADMIN"`
- [ ] User ownership validated in queries

### 4. Governance Files
- [ ] `PLAN.md` — task(s) marked `[x]` done
- [ ] `CHANGELOG.md` — entry added under `[Unreleased]`
- [ ] `PROJECT_CONTEXT.md` — updated if structural changes were made

### 5. Commit Message
- [ ] Follows format: `type(scope): description`
- [ ] Valid type: feat, fix, refactor, docs, test, chore, style, schema
- [ ] Valid scope: products, cart, checkout, auth, admin, layout, config, db, api
- [ ] Description is concise and explains the "why"

## Instructions

1. Run through each checklist item.
2. For items that can be automated, run the relevant command.
3. For items that require review, scan the staged changes.
4. Report any failures with specific file:line references.
5. If all pass, confirm ready to commit.

## Output

```
## Pre-Commit Check

- [PASS] Code quality (0 issues)
- [PASS] Plan compliance
- [WARN] Security — review needed for X
- [PASS] Governance files updated
- [PASS] Commit message format

**Ready to commit: YES / NO**
```
