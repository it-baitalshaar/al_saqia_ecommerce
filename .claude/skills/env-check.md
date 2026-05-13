---
description: Validate environment configuration — check .env exists, required variables are set, no secrets committed.
user_invocable: true
---

# Environment Check

Validate that environment configuration is correct and safe.

## Steps

### 1. Check .env Files Exist

```bash
ls -la .env .env.local .env.example 2>/dev/null
```

- `.env.example` should always exist as reference
- `.env` or `.env.local` should exist for local dev

### 2. Validate Required Variables

**Core (always required):**
- `DATABASE_URL` — PostgreSQL connection string
- `NEXTAUTH_SECRET` — min 32 characters
- `NEXTAUTH_URL` — app URL (http://localhost:3000 for dev)

**Stripe (required for checkout):**
- `STRIPE_SECRET_KEY` — starts with `sk_test_` (dev) or `sk_live_` (prod)
- `STRIPE_PUBLISHABLE_KEY` — starts with `pk_test_` or `pk_live_`
- `STRIPE_WEBHOOK_SECRET` — starts with `whsec_`

**Image Upload (depends on UPLOAD_PROVIDER):**
- `UPLOAD_PROVIDER` — one of: `local`, `vercel-blob`, `cloudinary`, `s3`
- If `vercel-blob`: `BLOB_READ_WRITE_TOKEN`
- If `cloudinary`: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- If `s3`: `S3_BUCKET`, `S3_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`

### 3. Security Checks

- [ ] `.env` files are in `.gitignore`
- [ ] No `.env` files committed to git (`git ls-files | grep '\.env'`)
- [ ] No default/example values used (check for `changeme`, `secret`, `password123`)
- [ ] Stripe test keys in dev, live keys in production
- [ ] No secrets in `site.config.json`
- [ ] No secrets in docker-compose or Dockerfiles

### 4. Format Validation

- [ ] DATABASE_URL is valid PostgreSQL URI
- [ ] URLs don't have trailing slashes
- [ ] NEXTAUTH_SECRET is long enough (32+ chars)

## Output

```
## Environment Check

### Variables
| Status | Variable | Issue |
|---|---|---|
| ✅ | DATABASE_URL | Set, valid format |
| ❌ | STRIPE_SECRET_KEY | Missing |
| ⚠️ | UPLOAD_PROVIDER | Not set (defaults to "local") |

### Security
- [ ] .env in .gitignore: ✅
- [ ] No secrets in git: ✅
- [ ] No default values: ✅

### Result: PASS / FAIL / WARNINGS
```
