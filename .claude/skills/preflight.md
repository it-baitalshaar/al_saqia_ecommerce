---
description: Pre-push validation. Runs plan check, code quality, security scan, and governance file validation before pushing.
user_invocable: true
---

# Preflight Check

Full pre-push validation. Runs all checks against changed files.

## Steps

Run these in order. Stop on any CRITICAL/BLOCK finding.

### 1. Plan Compliance
- Read `PLAN.md` — is the work in the current phase?
- Check task is marked as in-progress or done
- Verify no scope creep beyond the task

### 2. Code Quality
- TypeScript strict compliance (no `any`, no `@ts-ignore`)
- Code style (max line/file length, naming, import order)
- shadcn/ui components used (no raw HTML where component exists)
- Prices in cents, displayed with `formatCurrency()`
- Config values from `site.config.json`, not hardcoded

### 3. Security Scan
- No secrets in code or staged files
- Auth middleware on all protected routes
- Admin routes double-check role
- No sensitive fields in API responses
- Input validation with Zod on all endpoints
- Stripe webhook signature verified

### 4. Governance Files
- `PLAN.md` — tasks marked done?
- `CHANGELOG.md` — entry for this work?
- `PROJECT_CONTEXT.md` — updated if structural change?

### 5. Build Verification
```bash
pnpm build          # Next.js build
pnpm lint           # ESLint
```

## Output

```
## Preflight Results

1. [PASS] Plan compliance — implements task X.Y
2. [PASS] Code quality — 0 errors, 2 warnings
3. [WARN] Security — review auth check in new API route (file:line)
4. [PASS] Governance files updated
5. [PASS] Build clean

**Ready to push: YES / NO**
**Blockers:** [list if any]
```
