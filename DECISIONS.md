# Architectural Decision Records

> Each decision follows the format: Context → Decision → Consequences.
> These are the "why" behind the architecture. Refer to PROJECT_CONTEXT.md for the "what".

---

## ADR-001: Next.js App Router over Pages Router

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Next.js offers two routing paradigms. Pages Router is stable and well-documented. App Router is newer, supports React Server Components natively, and is the recommended path forward.

**Decision:** Use App Router exclusively. No Pages Router files.

**Consequences:**
- (+) Server Components by default — smaller client bundles, direct DB access in pages
- (+) Nested layouts — admin and account sections get their own layout with sidebar
- (+) Route groups — `(auth)` group for login/register without affecting URL structure
- (+) Future-proof — App Router is where Next.js investment is going
- (-) Some libraries have incomplete App Router support (though major ones are fine now)
- (-) Slightly steeper learning curve for developers coming from Pages Router

---

## ADR-002: NextAuth.js over Custom Auth

**Date:** 2026-03-11
**Status:** Accepted

**Context:** The user initially considered fully custom auth. We need email/password login at minimum, with the possibility of adding social logins later. Auth must be secure (httpOnly cookies, CSRF protection, proper session handling).

**Decision:** Use NextAuth.js with CredentialsProvider for email/password. JWT session strategy (stateless). Role (USER/ADMIN) embedded in JWT token via callbacks.

**Consequences:**
- (+) Handles session management, CSRF, cookie security out of the box
- (+) Adding Google/GitHub login later is trivial (add provider, done)
- (+) Well-tested security model — not rolling our own
- (+) `getServerSession()` in Server Components, `useSession()` in Client Components
- (+) Middleware integration via `getToken()` — lightweight route protection
- (-) Credentials provider doesn't support "magic link" or "email verification" natively (would need custom)
- (-) Some NextAuth patterns require understanding callbacks (jwt, session) to extend types

---

## ADR-003: Stripe Checkout Sessions over Payment Intents

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Stripe offers two payment approaches. Payment Intents give full control over the payment UI. Checkout Sessions redirect to Stripe's hosted page.

**Decision:** Use Stripe Checkout Sessions. Stripe hosts the payment page entirely.

**Consequences:**
- (+) Zero PCI scope — card details never touch our server
- (+) Stripe handles 3D Secure, card validation, receipts, error states
- (+) Way less frontend code — no card input components to build
- (+) Supports multiple payment methods (Apple Pay, Google Pay) automatically
- (-) Less control over payment page design (Stripe branding visible)
- (-) Redirect flow — user leaves the site briefly
- (-) If custom payment UI is needed later, would need to migrate to Payment Intents

---

## ADR-004: Prices as Integers (Cents)

**Date:** 2026-03-11
**Status:** Accepted

**Context:** JavaScript floating point: `0.1 + 0.2 !== 0.3`. Money calculations must be exact. Stripe also expects amounts in cents.

**Decision:** Store all prices as integers in cents (e.g., $29.99 = 2999). A utility function `formatCurrency(amountInCents, currency, locale)` handles display. Reads currency/locale from `site.config.json`.

**Consequences:**
- (+) No floating point errors in calculations
- (+) Direct compatibility with Stripe API (expects cents)
- (+) Database operations (SUM, etc.) are exact
- (+) One formatting function controls all price display
- (-) Developers must remember to divide by 100 for display (mitigated by `formatCurrency()`)
- (-) Seed data and admin forms must input cents (or the form converts)

---

## ADR-005: Flat Product Variants over Normalized Variant Types

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Product variants (Size S/M/L, Color Red/Blue) can be modeled two ways:
1. **Flat**: Each variant is a row with `name` ("Size") and `value` ("M") on the Product.
2. **Normalized**: VariantType table (Size, Color) → VariantValue table (S, M, L) → ProductVariant junction with stock/price.

**Decision:** Flat model. `ProductVariant` has `name`, `value`, `stock`, `priceDiff` directly on the product.

**Consequences:**
- (+) Simpler queries — no joins to display variants
- (+) Simpler admin form — just add rows, no type management
- (+) Good enough for most stores (clothing, accessories, etc.)
- (-) No independent stock tracking per combination (e.g., "Size M + Color Blue" as a single SKU)
- (-) If a store needs 100+ variant combinations with independent inventory, this model doesn't scale
- (-) Variant type consistency depends on admin discipline (could type "size" vs "Size")

**Migration path:** If cross-variant combinations need independent tracking, normalize by adding a `VariantType` model and a junction `ProductSKU` table. Existing data can be migrated.

---

## ADR-006: Dual-Mode Cart (localStorage + DB)

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Guest users need a cart, but we can't store cart in DB without a user ID. Authenticated users should have persistent carts across devices.

**Decision:**
- **Guest**: Cart stored in `localStorage` as `Array<{productId, variantId, quantity}>`.
- **Authenticated**: Cart stored in DB via `Cart` + `CartItem` tables, accessed through `/api/cart` endpoints.
- **On login**: Merge localStorage items into DB cart (upsert), then clear localStorage.

**Consequences:**
- (+) Guests can shop without creating an account
- (+) Auth users get persistent carts across devices/sessions
- (+) Merge on login preserves guest browsing work
- (-) Cart hook (`use-cart.ts`) has dual code paths — more complex
- (-) Guest cart lost if browser data cleared
- (-) Merge logic needs to handle conflicts (same product in both carts → sum quantities)

---

## ADR-007: Server Components for Data Fetching, No Internal API Roundtrip

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Next.js App Router pages are Server Components by default. They can import Prisma and query the DB directly. Alternatively, pages could fetch from their own API routes.

**Decision:** Server Component pages query Prisma directly. API routes exist only for:
1. Client-side mutations (cart add/remove, checkout submit)
2. External consumers (public product list for future mobile app)
3. Webhooks (Stripe)

**Consequences:**
- (+) No unnecessary network roundtrip (page → own API → DB)
- (+) Simpler code — just import prisma, query, render
- (+) Better performance — one DB call, no serialization overhead
- (+) API routes stay focused on mutations and external access
- (-) Data fetching logic not reusable across pages and API (some duplication)
- (-) If the template later becomes a separate frontend + API architecture, data layer needs extraction

---

## ADR-008: site.config.json over Environment Variables for Branding

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Store identity (name, logo, colors, contact) could live in env vars, a DB table, a CMS, or a JSON file.

**Decision:** Single `site.config.json` file at project root. Imported at build time. Tailwind config reads it for theme colors.

**Consequences:**
- (+) One file to customize = dead simple for template users
- (+) Type-safe — TypeScript type for the config shape
- (+) Build-time import — no runtime file reads, no API calls
- (+) Git-trackable — config changes are versioned
- (+) Tailwind integration — colors available as `primary` and `accent` classes
- (-) Changes require rebuild (not runtime-configurable)
- (-) Can't change branding from an admin panel (would need DB-backed config)
- (-) Multiple environments need different builds if branding differs (unlikely for a single store)

---

## ADR-009: shadcn/ui over Full Component Library

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Options: MUI, Chakra, Radix primitives, or shadcn/ui. Need accessible, customizable components that work with Tailwind.

**Decision:** shadcn/ui — components are copied into the project (not a dependency), built on Radix primitives, styled with Tailwind.

**Consequences:**
- (+) Full ownership of component code — can modify anything
- (+) No version lock-in — components are files in our repo
- (+) Built on Radix = accessible by default (keyboard, screen readers)
- (+) Tailwind-native — consistent with our styling approach
- (+) Tree-shakeable — only install components we use
- (-) No automatic updates — must manually pull component updates
- (-) More initial setup than `npm install @mui/material`

---

## ADR-010: Zod for Shared Validation

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Need validation on both client (forms) and server (API routes). Maintaining two sets of rules is error-prone.

**Decision:** Zod schemas defined once in `src/validators/`. Used server-side in API route handlers. Used client-side via `@hookform/resolvers/zod` with react-hook-form. TypeScript types inferred from schemas via `z.infer<>`.

**Consequences:**
- (+) Single source of truth — one schema, used everywhere
- (+) Type inference — `z.infer<typeof registerSchema>` = no separate type definition
- (+) Composable — schemas can extend/merge
- (+) Great error messages out of the box
- (-) Another dependency to learn (though API is small)
- (-) Complex nested validation (conditional fields) can get verbose

---

## ADR-011: Shipping Methods as DB Model, Not Config

**Date:** 2026-03-11
**Status:** Accepted

**Context:** Initially, shipping was a simple `flatRate` + `freeAbove` config in `site.config.json`. But real stores need: multiple delivery options, in-store pickup at different locations, admin-adjustable rates, and the ability to enable/disable methods without redeploying. Hardcoding shipping in a config file means every rate change requires a developer.

**Decision:** Shipping methods are a `ShippingMethod` model in the database, managed via the admin panel. Each method has a `type` field (`DELIVERY` or `PICKUP`), pricing, and optional pickup location details. Orders snapshot the shipping method and cost at creation time.

**Schema:**
```
ShippingMethod {
  id, name, description
  type: DELIVERY | PICKUP
  priceInCents: Int (0 for free/pickup)
  freeAboveInCents: Int? (null = never free, 0 = always free)
  estimatedDays: String? (null for pickup)
  pickupAddress: String? (null for delivery)
  pickupInstructions: String? (null for delivery)
  isActive: Boolean
  createdAt, updatedAt
}
```

**Example configurations an admin can create:**
- "Standard Delivery" — $5.00, free above $50
- "Express Delivery" — $12.00, 1-2 days, never free
- "Store Pickup — Downtown" — free, with address + instructions
- "Store Pickup — Mall Branch" — free, different address

**Consequences:**
- (+) Admin can add/edit/disable shipping methods without code changes or redeployment
- (+) Supports multiple delivery options AND multiple pickup locations
- (+) Order snapshots shipping cost — immune to future rate changes
- (+) Clean separation: `site.config.json` = branding (static), DB = operational settings (dynamic)
- (+) Status flow adapts to type: DELIVERY → SHIPPED → DELIVERED, PICKUP → READY_FOR_PICKUP → PICKED_UP
- (-) More complex checkout UI — user selects shipping method before payment
- (-) Admin panel needs a shipping management section (more pages)
- (-) Seed data must include at least one default shipping method

---

## ADR-012: Operational Settings in DB vs Branding in Config File

**Date:** 2026-03-11
**Status:** Accepted

**Context:** The template has two kinds of settings:
1. **Branding** — store name, logo, colors, contact, socials. Changed once on setup, rarely after.
2. **Operational** — tax rate, order number prefix, minimum order amount. Changed by admin at runtime.

Putting everything in `site.config.json` means admin can't change operational settings without code access. Putting everything in DB means branding changes need an admin panel (overkill for a template).

**Decision:** Split settings into two layers:
- **`site.config.json`** — Branding only (name, logo, theme, contact, socials, feature flags). Changed by developer on template setup. Read at build time.
- **`StoreSettings` table** — Operational settings (tax rate, tax enabled, order prefix, min order amount). Changed by admin at runtime via admin panel. Read at request time.

**StoreSettings model** uses key-value pattern:
```
StoreSettings {
  id, key (unique), value (String), createdAt, updatedAt
}
```

**Seeded defaults:**
| Key | Default Value | Description |
|-----|--------------|-------------|
| `taxRate` | `"0"` | Tax percentage (e.g., "8.25" = 8.25%) |
| `taxEnabled` | `"false"` | Whether to apply tax |
| `orderPrefix` | `"ORD"` | Prefix for order numbers |
| `minOrderAmountInCents` | `"0"` | Minimum order total (0 = no minimum) |

**Consequences:**
- (+) Template setup is still "swap JSON file + deploy" — dead simple for branding
- (+) Admin can change tax rates, order settings without developer help
- (+) Clean separation of concerns — each layer does one job
- (+) Key-value pattern is extensible without schema migrations
- (-) Two places to configure things — could confuse template users initially (README must clarify)
- (-) Key-value pattern loses type safety — helper function needed to parse values
- (-) StoreSettings reads are per-request (cacheable with Next.js `unstable_cache` or React `cache`)

---

## ADR-013: Order Status Adapts to Shipping Type

**Date:** 2026-03-11
**Status:** Accepted

**Context:** With both delivery and pickup as shipping options, a single linear status flow doesn't work. "SHIPPED" makes no sense for pickup orders. "READY_FOR_PICKUP" makes no sense for delivery orders.

**Decision:** Expand `OrderStatus` enum to cover both flows. The admin panel shows only contextually valid transitions based on the order's shipping type.

**Status flows:**
```
Delivery:  PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED
Pickup:    PENDING → CONFIRMED → PROCESSING → READY_FOR_PICKUP → PICKED_UP
Both:      Any status → CANCELLED (admin only)
Both:      DELIVERED/PICKED_UP → REFUNDED (admin only)
```

**Full enum:** `PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, READY_FOR_PICKUP, PICKED_UP, CANCELLED, REFUNDED`

**Consequences:**
- (+) Accurate status tracking — no confusing "SHIPPED" on a pickup order
- (+) Admin UI can filter valid next-statuses based on current status + shipping type
- (+) Customer sees contextually correct status on their order page
- (-) More enum values = more UI states to handle (badges, labels, icons)
- (-) Status transition logic needs a helper function (not just any status → any status)
- (-) Seed data and tests need to cover both flows

---

## ADR-014: Pluggable Image Storage (Local, Vercel Blob, Cloudinary, S3)

**Date:** 2026-03-17
**Status:** Accepted

**Context:** Product images need to be uploaded by the admin. Different template users will deploy to different environments — some on Vercel, some on AWS, some self-hosted. Hardcoding a single storage provider limits the template's flexibility. We also want a zero-config option for local development.

**Decision:** Implement a pluggable image upload adapter system. An environment variable `UPLOAD_PROVIDER` selects the active adapter. Four adapters available:

1. **local** (default) — saves to `public/uploads/`, returns `/uploads/filename.jpg`. Zero config, works everywhere, good for dev and small stores.
2. **vercel-blob** — uses `@vercel/blob`. Best for Vercel deployments.
3. **cloudinary** — uses Cloudinary SDK. Good image transformations, generous free tier.
4. **s3** — uses AWS SDK. Most flexible, works with any S3-compatible storage (R2, MinIO, etc.).

**File structure:**
```
src/lib/upload/
├── index.ts          # Reads UPLOAD_PROVIDER env, routes to correct adapter
├── local.ts          # Save to /public/uploads/
├── vercel-blob.ts    # Vercel Blob adapter
├── cloudinary.ts     # Cloudinary adapter
└── s3.ts             # S3 adapter
```

Each adapter exports: `uploadImage(file: File): Promise<string>` (returns URL) and `deleteImage(url: string): Promise<void>`.

**Consequences:**
- (+) Template works out of the box with local storage — zero config for dev
- (+) Template user picks provider by setting one env var + provider-specific credentials
- (+) Each adapter is independent — unused adapters don't affect bundle (dynamic import)
- (+) New adapters easy to add (implement two functions, add to router)
- (-) Local storage doesn't scale (images in git, no CDN) — suitable for dev/small only
- (-) Each adapter has its own env vars (documented in .env.example)
- (-) File uploads add API complexity (multipart form data, size limits, type validation)

---

## ADR-015: No Guest Checkout (Auth Required)

**Date:** 2026-03-17
**Status:** Accepted

**Context:** Guest checkout adds complexity: need email field at checkout, guest order lookup system, "check order status" page with email + order ID, and orders not linked to any account. Meanwhile, the cart already works for guests (localStorage), so browsing has zero friction.

**Decision:** Auth required to checkout. Guests can browse and add to cart freely. When they click "Checkout", they're redirected to login/register with a return URL back to checkout. Cart merges on login.

**Consequences:**
- (+) Simpler checkout — no extra email field, no guest order tracking system
- (+) All orders tied to user accounts — cleaner data model
- (+) Cart merge already handles the transition seamlessly
- (+) Users get order history, saved addresses automatically
- (-) Slight friction for first-time buyers (must create account)
- (-) No "buy as guest" option may reduce conversion for impulse purchases

---

## ADR-016: Order Cancellation — Admin Only

**Date:** 2026-03-17
**Status:** Accepted

**Context:** Should users be able to cancel their own orders, or should cancellation be admin-only?

**Decision:** Admin only. Users who want to cancel must contact the store via email or phone (displayed from `site.config.json` contact info). The admin then cancels from the admin panel.

**Consequences:**
- (+) Simpler — no self-service cancellation logic or time windows to implement
- (+) Admin has full control over all order state changes
- (+) Prevents accidental cancellations
- (+) Contact info already available in site config
- (-) Slower cancellation process for users (depends on admin response time)
- (-) No automated cancellation before processing

---

## ADR-017: Tracking Number Required When Marking Shipped

**Date:** 2026-03-17
**Status:** Accepted

**Context:** When an admin transitions a delivery order to SHIPPED status, should a tracking number be required or optional?

**Decision:** Required. The admin must provide a tracking number when marking a delivery order as SHIPPED. The tracking number is displayed to the customer on their order detail page.

**Consequences:**
- (+) Customers always get tracking info for shipped orders
- (+) Prevents "shipped" orders with no way to track them
- (+) Clear data — if status is SHIPPED, tracking number exists
- (-) Admin can't mark as shipped if they don't have tracking yet (must wait)
- (-) Some shipping methods may not provide tracking — admin would need a placeholder

---

## Decision Log

| ADR | Title | Date | Status |
|-----|-------|------|--------|
| 001 | App Router over Pages Router | 2026-03-11 | Accepted |
| 002 | NextAuth.js over Custom Auth | 2026-03-11 | Accepted |
| 003 | Stripe Checkout Sessions over Payment Intents | 2026-03-11 | Accepted |
| 004 | Prices as Integers (Cents) | 2026-03-11 | Accepted |
| 005 | Flat Product Variants over Normalized | 2026-03-11 | Accepted |
| 006 | Dual-Mode Cart (localStorage + DB) | 2026-03-11 | Accepted |
| 007 | Server Components for Data, No Internal API Roundtrip | 2026-03-11 | Accepted |
| 008 | site.config.json over Env Vars for Branding | 2026-03-11 | Accepted |
| 009 | shadcn/ui over Full Component Library | 2026-03-11 | Accepted |
| 010 | Zod for Shared Validation | 2026-03-11 | Accepted |
| 011 | Shipping Methods as DB Model, Not Config | 2026-03-11 | Accepted |
| 012 | Operational Settings in DB vs Branding in Config | 2026-03-11 | Accepted |
| 013 | Order Status Adapts to Shipping Type | 2026-03-11 | Accepted |
| 014 | Pluggable Image Storage (Local, Vercel Blob, Cloudinary, S3) | 2026-03-17 | Accepted |
| 015 | No Guest Checkout (Auth Required) | 2026-03-17 | **Superseded by ADR-018** |
| 016 | Order Cancellation — Admin Only | 2026-03-17 | Accepted |
| 017 | Tracking Number Required When Marking Shipped | 2026-03-17 | Accepted |
| 018 | Guest Checkout Allowed (Supersedes ADR-015) | 2026-03-18 | Accepted |

---

## ADR-018: Guest Checkout Allowed

**Status**: Accepted (supersedes ADR-015)
**Date**: 2026-03-18

### Context

ADR-015 required authentication for checkout to simplify the data model and ensure all orders had a userId. However, forcing account creation at checkout causes significant cart abandonment (~30% drop-off). The template targets UAE market where guest checkout is expected.

### Decision

Allow guest checkout without account creation:

1. **Order model**: `userId` is now nullable. Guest orders have `guestEmail` + `guestPhone` instead.
2. **Guest cart**: remains in localStorage (no DB cart for guests).
3. **Checkout API**: session is optional. Guests provide email + phone + name in checkout body.
4. **Order tracking**: guests track via `/track` page using order number + email.
5. **Cart merge**: still works when guest later creates account and logs in.
6. **Success page**: prompts "Create account to save your info" after guest order.

### Consequences

- **Positive**: lower checkout friction, higher conversion, matches UAE market expectation
- **Positive**: auth users still get full account features (order history, saved addresses)
- **Negative**: guest orders can't be viewed in /account/orders (only via /track)
- **Negative**: slightly more complex checkout API (dual code path)
- **Migration**: existing orders unaffected (all have userId set)
