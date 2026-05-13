# Ecommerce Template — Project Rules

> These rules are ENFORCED. Claude must follow them in every interaction.

---

## Source of Truth

| File | Scope |
|---|---|
| `PLAN.md` | 8-phase, 139-task implementation plan with checkboxes + verification checklists |
| `PROJECT_CONTEXT.md` | Architecture, tech stack, route map, folder structure, key flows |
| `DECISIONS.md` | 17 ADRs (Architectural Decision Records) with Context → Decision → Consequences |
| `CHANGELOG.md` | Version history following Keep a Changelog format |
| `CLAUDE.md` | This file — project rules, agents, skills (you are reading it) |
| `plan/01-user-journeys.md` | Step-by-step user flows for every path (8 journeys + edge cases) |
| `plan/02-schema.md` | Full Prisma-level schema spec (12 models, 3 enums, every field typed) |

### Plan Modification Rules

- **NEVER modify plan files without explicit user approval.** If you believe a plan change is needed, propose it first.
- If implementation reveals a plan gap or conflict, stop and flag it — do not silently deviate.
- When proposing plan changes, reference the specific file, task number, or ADR affected.
- All plan changes must be logged in `CHANGELOG.md`.

---

## Tech Identity

- **Framework**: Next.js 14+ (App Router ONLY — no Pages Router)
- **Language**: TypeScript strict mode — no `any`, no `@ts-ignore`
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js (credentials + JWT)
- **Payments**: Stripe Checkout Sessions
- **Styling**: Tailwind CSS + shadcn/ui
- **Validation**: Zod (shared client + server)
- **Package Manager**: `pnpm` (not npm or yarn)

---

## Code Style (ENFORCED)

### TypeScript
- Strict mode — zero `any` types (use `unknown` if truly needed)
- Prefer `const` over `let`, never `var`
- Use early returns to reduce nesting
- Max function length: 50 lines
- Max file length: 300 lines
- No `@ts-ignore` or `@ts-expect-error` without a comment explaining why

### Naming
- Components: `PascalCase` (ProductCard.tsx)
- Files: `kebab-case` (product-card.tsx) — except components which match their export
- Functions/variables: `camelCase`
- Constants: `SCREAMING_SNAKE_CASE`
- Types/Interfaces: PascalCase with prefix (`IUser`, `TResponse`, `ICartItem`)
- Zod schemas: camelCase with `Schema` suffix (`loginSchema`, `createProductSchema`)

### Imports (STRICT ORDER)
1. External libraries (`next`, `react`, `stripe`, `zod`)
2. Internal modules (`@/lib/...`, `@/components/...`)
3. Relative imports (`./`, `../`)
4. Types (`import type { ... }`)
5. Styles (if any)

### Path Alias
- ALWAYS use `@/` alias for imports (maps to `src/`)
- Never use deep relative paths (`../../../lib/prisma`)
- Example: `import { prisma } from "@/lib/prisma"`

---

## Architecture Rules (ENFORCED)

### Server vs Client Components
- **Default to Server Components** — every page and layout is a Server Component unless it needs interactivity
- **Client Components only for**: forms, cart interactions, variant selectors, dropdowns, modals, anything with `useState`/`useEffect`/`onClick`
- Mark Client Components with `"use client"` at the top
- Server Components query Prisma directly — no internal API fetch

### API Routes
- API routes are for: client-side mutations, external consumers, webhooks
- Every API route MUST:
  1. Validate input with Zod schema
  2. Check auth (getServerSession) for protected routes
  3. Check role for admin routes
  4. Return proper status codes (200, 201, 400, 401, 403, 404, 409, 500)
  5. Never expose sensitive data (no passwords, no internal IDs unless needed)

### Database
- NEVER write raw SQL — use Prisma client
- Prices ALWAYS in cents (integers) — use `formatCurrency()` for display
- Use transactions for multi-step operations (order creation)
- Use `include` and `select` to control query shape — don't over-fetch

### Auth
- Passwords: bcrypt with 12 rounds minimum
- Sessions: JWT strategy (stateless)
- Route protection: middleware.ts for page routes, getServerSession for API routes
- Role check: ALWAYS verify `session.user.role === "ADMIN"` in admin routes
- Never trust client-side role checks alone

### Validation
- EVERY user input validated with Zod — both client AND server
- Same schema used in both places (import from `@/validators/`)
- Sanitize all text inputs
- Never interpolate user input into queries (Prisma parameterizes automatically)

### Branding & Config
- ALL brand values come from `site.config.json` — never hardcode store name, colors, contact
- Theme colors come from Tailwind config (which reads site.config.json)
- Use `primary` and `accent` color classes — never hardcode hex in components
- Currency formatting: always use `formatCurrency()` from `@/lib/utils`
- **Two config layers** (see ADR-012):
  - `site.config.json` = branding (name, logo, colors, contact) — static, build-time
  - `StoreSettings` table = operational (tax, order prefix) — runtime, admin-managed
- Shipping methods come from DB (`ShippingMethod` table) — never hardcode rates or options
- Read store settings via `getStoreSetting()` / `getAllStoreSettings()` from `@/lib/settings`

---

## Component Rules

### shadcn/ui
- Use shadcn/ui components over raw HTML elements:
  - `<Button>` not `<button>`
  - `<Input>` not `<input>`
  - `<Card>` not `<div className="border rounded...">`
  - `<Table>` not `<table>`
  - `<Badge>` for status indicators
  - `<Sheet>` for mobile nav
  - `<Dialog>` for modals/confirmations
  - `<Skeleton>` for loading states
- Never modify files in `src/components/ui/` directly — extend with wrapper components if needed

### Custom Components
- One component per file
- Props interface defined at top of file with `I` prefix (`IProductCardProps`)
- Default exports for page components, named exports for shared components
- Keep components focused — if it does too much, split it

### Forms
- Always use `react-hook-form` + `@hookform/resolvers/zod`
- Never use uncontrolled forms with raw `onSubmit`
- Show validation errors inline below fields
- Disable submit button while submitting
- Show loading state during async operations

---

## Security Rules (CRITICAL)

- Never commit `.env` files — only `.env.example` with placeholder values
- Never log sensitive data (passwords, tokens, card info)
- Never expose user data to other users (validate ownership in every query)
- Stripe webhook: ALWAYS verify signature before processing
- CORS: do not allow all origins
- Admin routes: double-check — middleware AND route-level auth
- SQL injection: impossible with Prisma, but never use `$queryRaw` with interpolation

---

## Tracking (MANDATORY)

> After EVERY significant change, update these files. This is not optional.

### After completing any task:
1. **PLAN.md** — Mark task(s) `[x]` DONE, update phase status in progress table
2. **CHANGELOG.md** — Add entry under `[Unreleased]` section describing what changed
3. **PROJECT_CONTEXT.md** — Update "Current State" section, update any affected architecture docs

### After making an architectural decision:
1. **DECISIONS.md** — Add new ADR with Context → Decision → Consequences
2. **PROJECT_CONTEXT.md** — Update relevant sections to reflect the decision

### Changelog format:
```markdown
### Added
- Description of new feature/file

### Changed
- Description of modification

### Fixed
- Description of bug fix
```

---

## File Organization

```
src/
├── app/          # Pages and API routes ONLY — no business logic
├── components/   # UI components organized by domain
│   ├── ui/       # shadcn/ui (DO NOT MODIFY)
│   ├── layout/   # Header, Footer, Sidebar, MobileNav
│   ├── products/ # Product-related components
│   ├── cart/     # Cart-related components
│   ├── checkout/ # Checkout-related components
│   ├── auth/     # Login, Register forms
│   ├── account/  # Account/profile components
│   └── admin/    # Admin panel components
├── lib/          # Utilities, clients, config
├── hooks/        # Custom React hooks
├── types/        # TypeScript type definitions
└── validators/   # Zod schemas
```

### Rules:
- No business logic in `app/` pages — extract to `lib/` or keep in Server Component queries
- No API calls in Server Components — query Prisma directly
- No Prisma imports in Client Components — go through API routes or props
- Types go in `types/` — not scattered in component files
- Validators go in `validators/` — not inline in API routes

---

## Agent Instructions

### When implementing a phase:
1. Read PLAN.md first — understand what tasks are in the phase
2. Read PROJECT_CONTEXT.md — understand current architecture and constraints
3. Read DECISIONS.md — understand the "why" behind choices
4. Read `plan/01-user-journeys.md` — understand the user flows being implemented
5. Read `plan/02-schema.md` — understand the data model (for DB/API work)
6. Implement tasks in order (dependencies matter)
7. After each task: mark it done in PLAN.md
8. After phase complete: update CHANGELOG.md, PROJECT_CONTEXT.md, PLAN.md progress table
9. Run verification checklist at end of phase

### When asked to make a change:
1. Check if it conflicts with any ADR in DECISIONS.md
2. If it requires a new architectural decision, add an ADR first
3. Implement the change
4. Update all tracking files

### When debugging:
1. Check PLAN.md for what's been implemented
2. Check PROJECT_CONTEXT.md for expected behavior
3. Check DECISIONS.md for constraints that might be relevant
4. Fix the issue
5. Log the fix in CHANGELOG.md

---

## Testing Rules (ENFORCED)

### Automated Tests
- Every API route, component, and validator MUST have co-located tests (`*.test.ts(x)` next to source)
- Tests are written immediately after creating each file — not batched to the end
- A task is NOT complete until its tests pass
- Use `vitest` for all tests — run with `pnpm test:run`
- Mock Prisma via `@/test/mocks/prisma`, NextAuth via `@/test/mocks/next-auth`
- Use `renderWithProviders()` from `@/test/helpers` for component tests

### Manual Test Checklist
- Every feature must include a brief manual test checklist (browser steps)
- Format: numbered steps a human can follow to verify the feature works
- Include in output after implementing each feature

### Documentation Lookup
- ALWAYS use context7 MCP (`mcp__context7__resolve-library-id` + `mcp__context7__query-docs`) to look up current library documentation before implementing features
- Never rely on stale knowledge for library APIs — verify first

---

## Design System Rules (ENFORCED)

### Layout Components
- Use `<Container>` from `@/components/layout/Container` for page-width sections — NEVER write `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8` inline
- Use `<AuthCardLayout>` from `@/components/layout/AuthCardLayout` for auth pages (login, register, password reset)
- Header height is defined as CSS variable `--header-height` in `globals.css` — reference it, don't hardcode `h-14` or `8rem`

### Shared Constants
- Navigation links come from `MAIN_NAV_LINKS` and `FOOTER_NAV_LINKS` in `@/lib/constants` — never define nav links locally
- All layout tokens (spacing, sizing) that repeat 3+ times should be extracted to CSS custom properties or constants

### Base UI Component Patterns
- `Button` with `render={<Link>}` MUST have `nativeButton={false}` — prevents nested button warning
- Use `DropdownMenuLinkItem` (not `DropdownMenuItem`) for navigational links in dropdown menus — uses `Menu.LinkItem` for correct semantics
- Never nest interactive elements (button inside button, link inside button without `nativeButton={false}`)
- Sheet/Dialog close buttons: style the `Close` primitive directly, don't wrap with `<Button>` component
- Form error messages MUST have `id` and inputs MUST have `aria-describedby` pointing to error `id`
- Server error messages MUST have `role="alert"` for screen reader announcement

### Anti-Patterns
- No hardcoded container patterns (`mx-auto max-w-7xl px-...`) — use `Container`
- No duplicated layout wrappers — extract to shared component
- No magic numbers for layout calculations — use CSS variables

---

## BLOCKERS (Will Fail Review)

- ❌ `any` types
- ❌ Console.logs in production code
- ❌ Commented-out code blocks
- ❌ Magic numbers without constants
- ❌ Functions with more than 4 parameters
- ❌ Deeply nested callbacks (>3 levels)
- ❌ Hardcoded colors, store name, or config values
- ❌ Raw HTML elements where shadcn/ui component exists
- ❌ API route without Zod validation
- ❌ Protected route without auth check
- ❌ Prices as floats
- ❌ Hardcoded shipping rates or tax values (must come from DB)
- ❌ Order status transition without validating against ORDER_STATUS_TRANSITIONS
- ❌ Tracking files not updated after changes
- ❌ Secrets in code or git
- ❌ API route, page, or component without co-located tests
- ❌ Inline container pattern instead of `<Container>` component
- ❌ Duplicated navigation links instead of shared constants

---

## Commit Format

Use conventional commits. Every commit message must follow this format:

```
<type>(<scope>): <short description>

<optional body — explain WHY, not WHAT>
```

### Types

| Type | When |
|---|---|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `refactor` | Code restructuring (no behavior change) |
| `docs` | Documentation only |
| `test` | Adding or updating tests |
| `chore` | Build, config, tooling, deps |
| `style` | Formatting, linting (no logic change) |
| `schema` | Prisma schema changes or migrations |

### Scopes

| Scope | Area |
|---|---|
| `products` | Product listing, detail, variants, images |
| `cart` | Shopping cart (guest + auth) |
| `checkout` | Checkout flow, Stripe, order creation |
| `auth` | Login, register, NextAuth, middleware |
| `admin` | Admin panel (dashboard, product CRUD, orders, shipping, settings) |
| `account` | User account (profile, orders, addresses) |
| `layout` | Header, Footer, MobileNav, root layout |
| `config` | site.config.json, StoreSettings, Tailwind theme |
| `db` | Prisma schema, migrations, seed data |
| `api` | API routes |
| `upload` | Image upload adapters |

### Examples

```
feat(products): add product listing page with category filter
fix(checkout): validate stock before creating Stripe session
schema(db): add ShippingMethod model with DELIVERY/PICKUP types
refactor(cart): extract guest/auth cart logic into separate hooks
chore(config): add UPLOAD_PROVIDER to .env.example
```

---

## Versioning

Semantic versioning: `MAJOR.MINOR.PATCH`

- **Pre-1.0** (current): `0.x.y` — minor = phase milestone, patch = fixes/iterations
- `0.1.0` — Phase 1 complete (foundation, layout, config, DB)
- `0.2.0` — Phase 2 complete (authentication)
- `0.3.0` — Phase 3 complete (products)
- `0.4.0` — Phase 4 complete (shopping cart)
- `0.5.0` — Phase 5 complete (checkout & Stripe)
- `0.6.0` — Phase 6 complete (user account)
- `0.7.0` — Phase 7 complete (admin panel)
- `0.8.0` — Phase 8 complete (polish & finalize)
- `1.0.0` — Production-ready template release

---

## Working Rules

### Stay In Bounds

- Only implement what the current task/phase requires. No scope creep.
- Do not add features, utilities, or abstractions "for later."
- If a task touches code outside its scope, stop and confirm.
- Reference the PLAN.md phase checklist before starting any work.

### Task Planning

Before starting any non-trivial task:
1. Read the relevant PLAN.md phase and tasks
2. Read PROJECT_CONTEXT.md for architecture context
3. Read DECISIONS.md for constraints
4. Break into subtasks if needed
5. Follow the plan — if blocked, flag it, don't improvise

---

## Agents

Custom agents live in `.claude/agents/`. Each agent has a specific review or implementation focus.

| Agent | Model | Purpose |
|---|---|---|
| `plan-guardian` | opus | Validates work against PLAN.md, blocks scope creep |
| `nextjs-developer` | sonnet | Implements pages, components, API routes, hooks |
| `schema-engineer` | opus | Prisma schema, migrations, seed data |
| `security-auditor` | opus | Auth, data exposure, OWASP, Stripe webhook safety |
| `lint-reviewer` | sonnet | Code quality, TypeScript strictness, anti-patterns |
| `test-reviewer` | sonnet | Test coverage gaps, missing edge cases, flaky risks |
| `debugger` | opus | Incident triage, root cause analysis, hotfix guidance |

---

## Skills

Custom skills live in `.claude/skills/`. Invoke with `/skill-name`.

| Skill | Purpose |
|---|---|
| `/pre-commit` | Full pre-commit checklist (code, plan, security, governance) |
| `/update-changelog` | Update CHANGELOG.md after changes |
| `/update-context` | Update PROJECT_CONTEXT.md after structural changes |
| `/plan-check` | Verify work aligns with PLAN.md |
| `/preflight` | All checks before push (plan + lint + security + governance + build) |
| `/env-check` | Validate .env vars, no secrets committed |
| `/release-prep` | Version bump, changelog validation, release notes |

---

## File References

| File | Purpose |
|---|---|
| `CLAUDE.md` | This file — project rules, agents, skills |
| `PLAN.md` | 139-task implementation plan with phase tracking |
| `PROJECT_CONTEXT.md` | Architecture, routes, flows, folder structure |
| `DECISIONS.md` | 17 architectural decision records |
| `CHANGELOG.md` | Version history and change log |
| `plan/01-user-journeys.md` | 8 user journeys with step-by-step flows + edge cases |
| `plan/02-schema.md` | Full schema spec (12 models, 3 enums, every field, constraint, relation) |
| `site.config.json` | Store branding (name, logo, colors, contact, socials) |
| `.claude/agents/` | Agent definitions (7 agents) |
| `.claude/skills/` | Skill definitions (7 skills) |
