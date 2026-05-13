# Project Context — Ecommerce Template

> A customizable Next.js ecommerce template. Clone it, swap `site.config.json`, deploy your own store.
> Updated after every significant change. This is the architectural source of truth.

---

## Design Philosophy

The template should feel **complete but not opinionated**. Every store owner should be able to customize it without understanding the internals. The code should be clean enough to serve as a learning resource for Next.js ecommerce patterns.

### Principles

1. **Config over code** — Brand identity, colors, contact info, and feature flags live in one JSON file. No code changes needed to rebrand.
2. **Server-first** — Server Components by default. Client Components only where interactivity is required (forms, cart, variant selectors). This keeps the bundle small and pages fast.
3. **Type everything** — Zod schemas validate at runtime, TypeScript catches errors at build time. Shared schemas between client and server — single source of truth for validation.
4. **Flat and readable** — Early returns, small functions (<50 lines), small files (<300 lines). No deep nesting. A new developer should understand any file in under 2 minutes.
5. **Secure by default** — bcrypt 12 rounds, httpOnly cookies, parameterized queries (Prisma), Zod validation on every input, CSRF protection via NextAuth, Stripe webhook signature verification.

### What This Template IS

- A complete shopping experience: browse → cart → checkout → pay → track order
- An admin panel: manage products (with variants), view/manage orders
- A starting point that can be deployed to Vercel in minutes
- Clean, well-structured code that can be extended

### What This Template IS NOT

- A multi-vendor marketplace
- A CMS (no rich content editor, blog, etc.)
- An inventory management system (basic stock tracking only)
- A design showcase (functional UI, not pixel-perfect)

---

## Tech Stack

| Layer          | Technology                                | Why                                                    |
| -------------- | ----------------------------------------- | ------------------------------------------------------ |
| Framework      | Next.js 14+ (App Router)                  | RSC, file-based routing, API routes, Vercel-native     |
| Language       | TypeScript (strict mode)                  | Type safety, better DX, catch errors at build time     |
| Database       | PostgreSQL + Prisma ORM                   | Relational data, type-safe queries, easy migrations    |
| Auth           | NextAuth.js (credentials + JWT)           | Handles sessions, CSRF, cookies; extensible to OAuth   |
| Payments       | Stripe Checkout Sessions                  | Hosted payment page, less PCI scope, handles 3DS       |
| Styling        | Tailwind CSS + shadcn/ui                  | Utility-first, accessible components, themeable        |
| Validation     | Zod                                       | Runtime validation, shared schemas, infers TS types    |
| Image Storage  | Pluggable (local, Vercel Blob, Cloudinary, S3) | Template user picks via UPLOAD_PROVIDER env var |
| Forms          | react-hook-form + @hookform/resolvers/zod | Performance (uncontrolled), integrates with Zod        |
| Messaging      | WhatsApp Cloud API                        | Webhook auto-replies + order confirmation notifications |

### Key Dependencies

```
next, react, react-dom
typescript
prisma, @prisma/client
next-auth
stripe, @stripe/stripe-js
tailwindcss, @tailwindcss/typography
shadcn/ui (component-by-component install)
zod
react-hook-form, @hookform/resolvers
bcrypt (or bcryptjs for edge compat)
lucide-react (icons)
```

---

## Customization Layer — `site.config.json`

The entire store identity lives in one file at the project root:

```json
{
  "name": "My Store",
  "description": "A modern ecommerce store",
  "logo": "/images/logo.svg",
  "favicon": "/favicon.ico",
  "currency": "USD",
  "locale": "en-US",
  "theme": {
    "primaryColor": "#0f172a",
    "accentColor": "#3b82f6"
  },
  "contact": {
    "email": "support@mystore.com",
    "phone": "+1-555-0123"
  },
  "socials": {
    "twitter": "https://twitter.com/mystore",
    "instagram": "https://instagram.com/mystore",
    "facebook": "",
    "tiktok": ""
  },
  "features": {
    "reviewsEnabled": false
  }
}
```

**How it integrates:**
- `tailwind.config.ts` reads `theme.primaryColor` + `theme.accentColor` → maps to `colors.primary` and `colors.accent`
- Root layout reads `name`, `description` → HTML `<title>`, meta tags
- Header reads `logo`, `name` → site branding
- Footer reads `contact`, `socials` → footer content
- `formatCurrency()` reads `currency`, `locale` → price display everywhere
- `features` object → conditional rendering (e.g., guest checkout toggle)

**To rebrand**: Replace this one file. Optionally replace `/public/images/logo.svg`. Done.

> **Note:** Guest checkout was intentionally excluded (ADR-015). Users must login to checkout. The cart works for guests (localStorage) — they're redirected to login at checkout, then cart merges on login.

---

## Image Upload System

> Pluggable storage adapter. Set `UPLOAD_PROVIDER` env var to switch. See ADR-014.

```
src/lib/upload/
├── index.ts          # Reads UPLOAD_PROVIDER, routes to correct adapter
├── local.ts          # Save to /public/uploads/ (default, zero config)
├── vercel-blob.ts    # Vercel Blob adapter
├── cloudinary.ts     # Cloudinary adapter
└── s3.ts             # S3 adapter
```

Each adapter implements:
- `uploadImage(file: File): Promise<string>` — returns public URL
- `deleteImage(url: string): Promise<void>` — removes the image

| Provider | Env Vars Needed | Best For |
|----------|----------------|----------|
| `local` (default) | None | Development, small stores |
| `vercel-blob` | `BLOB_READ_WRITE_TOKEN` | Vercel deployments |
| `cloudinary` | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image transformations, CDN |
| `s3` | `S3_BUCKET`, `S3_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | AWS, R2, MinIO |

**API endpoint:** `POST /api/admin/upload` — accepts multipart form data, routes to active adapter, returns URL. Admin auth required.

---

## Database Schema

> All prices stored as **integers in cents** (e.g., $29.99 = 2999). Avoids floating point issues.
> `formatCurrency()` handles display conversion everywhere.

### Entity Relationship Summary

```
User (1) ──── (1) Cart
User (1) ──── (*) Order
User (1) ──── (*) Address

Category (1) ──── (*) Product

Product (1) ──── (*) ProductVariant
Product (1) ──── (*) ProductImage
Product (1) ──── (*) CartItem
Product (1) ──── (*) OrderItem

Cart (1) ──── (*) CartItem
CartItem (*) ──── (0..1) ProductVariant

ShippingMethod (1) ──── (*) Order

Order (1) ──── (*) OrderItem
Order (*) ──── (0..1) Address          ← null for pickup orders
OrderItem (*) ──── (0..1) ProductVariant

StoreSettings (standalone key-value)
```

### Models Detail

| Model | Fields | Notes |
|-------|--------|-------|
| **User** | id, email (unique), name?, hashedPassword, role (USER/ADMIN), timestamps | bcrypt 12 rounds for password |
| **Category** | id, name (unique), slug (unique) | Simple product grouping |
| **Product** | id, name, slug (unique), description, price (cents), categoryId, isActive, timestamps | Base price; variants adjust via priceDiff |
| **ProductVariant** | id, productId, name, value, stock, priceDiff (cents) | Flat key-value: name="Size" value="M". Unique on [productId, name, value] |
| **ProductImage** | id, productId, url, alt, position | Ordered by position. First image = thumbnail |
| **Cart** | id, userId (unique), timestamps | One cart per user. Guests use localStorage |
| **CartItem** | id, cartId, productId, variantId?, quantity | Unique on [cartId, productId, variantId] — prevents duplicates |
| **Address** | id, userId, fullName, line1, line2?, city, state, postalCode, country | Reusable across orders |
| **ShippingMethod** | id, name, description, type (DELIVERY/PICKUP), priceInCents, freeAboveInCents?, estimatedDays?, pickupAddress?, pickupInstructions?, isActive, timestamps | Admin-managed. See ADR-011 |
| **StoreSettings** | id, key (unique), value (String), timestamps | Key-value operational settings. See ADR-012 |
| **Order** | id, userId, addressId?, shippingMethodId, status, subtotalInCents, shippingCostInCents, taxInCents, totalInCents, shippingSnapshot (JSON), stripeSessionId?, stripePaymentIntentId?, trackingNumber?, notes?, timestamps | Snapshots everything at order time. addressId null for pickup orders. Tracking number **required** when status = SHIPPED (ADR-017) |
| **OrderItem** | id, orderId, productId, variantId?, productName, variantInfo?, quantity, unitPrice (cents) | **Snapshots product name + price** at order time — immune to future changes |

### Order Status Enum

```
PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED          (delivery)
PENDING → CONFIRMED → PROCESSING → READY_FOR_PICKUP → PICKED_UP (pickup)
Any → CANCELLED (admin only — users contact via email/phone, ADR-016)
DELIVERED/PICKED_UP → REFUNDED (admin only)
```

Full enum values: `PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, READY_FOR_PICKUP, PICKED_UP, CANCELLED, REFUNDED`

### Shipping Method Examples

```
Admin creates via /admin/shipping:
├── "Standard Delivery"      — type: DELIVERY, $5.00, free above $50, 5-7 days
├── "Express Delivery"       — type: DELIVERY, $12.00, never free, 1-2 days
├── "Store Pickup — Downtown"— type: PICKUP, free, address: "123 Main St", instructions: "Ring bell #3"
└── "Store Pickup — Mall"    — type: PICKUP, free, address: "456 Mall Rd", instructions: "Go to counter B"
```

### StoreSettings Defaults (seeded)

| Key | Default | Description |
|-----|---------|-------------|
| `taxRate` | `"0"` | Tax percentage (e.g., "8.25" = 8.25%) |
| `taxEnabled` | `"false"` | Whether to apply tax at checkout |
| `orderPrefix` | `"ORD"` | Prefix for order display numbers |
| `minOrderAmountInCents` | `"0"` | Minimum order total (0 = no minimum) |

### Variant Design Decision

Variants are **flat key-value pairs** per product, not a normalized VariantType→VariantValue structure:

```
Product: "Classic T-Shirt"
├── Variant: { name: "Size", value: "S", stock: 10, priceDiff: 0 }
├── Variant: { name: "Size", value: "M", stock: 15, priceDiff: 0 }
├── Variant: { name: "Size", value: "L", stock: 12, priceDiff: 0 }
├── Variant: { name: "Color", value: "Black", stock: 20, priceDiff: 0 }
├── Variant: { name: "Color", value: "White", stock: 18, priceDiff: 0 }
└── Variant: { name: "Color", value: "Navy", stock: 8, priceDiff: 200 }  // +$2.00
```

**Why flat?** Simpler queries, no joins for variant display, good enough for v1. A future v2 could normalize if cross-variant combinations (S+Black, M+White) need independent stock tracking.

### Configuration Layers

| Layer | File / Table | What lives here | Who changes it | When |
|-------|-------------|-----------------|---------------|------|
| **Branding** | `site.config.json` | Store name, logo, colors, contact, socials, feature flags | Developer | Template setup (requires rebuild) |
| **Operational** | `StoreSettings` table | Tax rate, order prefix, min order amount | Admin | Anytime via admin panel (runtime) |
| **Shipping** | `ShippingMethod` table | Delivery options, rates, pickup locations | Admin | Anytime via admin panel (runtime) |

### WhatsApp Integration

- Webhook route: `src/app/api/webhooks/whatsapp/route.ts`
- Helper: `src/lib/whatsapp.ts`
- Persistence: `WhatsappContact` + `WhatsappMessage` Prisma models
- Stripe checkout now enables phone collection so order confirmations can be sent over WhatsApp when a phone number is available
- Required env vars: `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`

**Template setup flow:** Clone → edit `site.config.json` → deploy → admin logs in → configure shipping methods + tax → add products → go live.

---

## Route Architecture

### Public Pages (no auth required)

| Route | Component Type | Data Source | Purpose |
|-------|---------------|-------------|---------|
| `/` | Server | Prisma (featured products) | Homepage: hero + featured products |
| `/products` | Server | Prisma + searchParams | Product grid + category filter + search |
| `/products/[slug]` | Server + Client | Prisma (product) + Client (variant/cart) | Product detail: images, variants, add-to-cart |
| `/cart` | Client | localStorage or API | Cart: items, quantities, summary |
| `/checkout` | Client (protected) | Cart data + forms | Shipping form + order summary + Stripe redirect |
| `/checkout/success` | Server | Stripe session_id | Order confirmation |

### Auth Pages (route group: `(auth)`)

| Route | Purpose |
|-------|---------|
| `/login` | Email/password login form |
| `/register` | Name/email/password registration form |

### User Pages (protected — requires USER or ADMIN role)

| Route | Component Type | Purpose |
|-------|---------------|---------|
| `/account` | Server + Client | Profile: edit name, email, password |
| `/account/orders` | Server | Order history list |
| `/account/orders/[id]` | Server | Order detail: items, status, tracking |

### Admin Pages (protected — requires ADMIN role)

| Route | Component Type | Purpose |
|-------|---------------|---------|
| `/admin` | Server | Dashboard: order count, revenue, recent orders |
| `/admin/products` | Server | Product list table (edit/delete actions) |
| `/admin/products/new` | Client | Create product form with variants |
| `/admin/products/[id]/edit` | Server + Client | Edit product form with variants |
| `/admin/orders` | Server | All orders with status filter |
| `/admin/orders/[id]` | Server + Client | Order detail + status update + tracking |
| `/admin/shipping` | Server + Client | Shipping methods CRUD (delivery + pickup) |
| `/admin/settings` | Server + Client | Store settings (tax, order prefix, etc.) |

### API Routes

| Route | Methods | Auth | Purpose |
|-------|---------|------|---------|
| `/api/auth/[...nextauth]` | GET/POST | Public | NextAuth handler |
| `/api/register` | POST | Public | Create user account (bcrypt hash) |
| `/api/products` | GET | Public | Product list (pagination, category filter) |
| `/api/cart` | GET, POST | User | Fetch cart, add item |
| `/api/cart/[itemId]` | PATCH, DELETE | User | Update quantity, remove item |
| `/api/checkout` | POST | User | Create order + Stripe session |
| `/api/webhooks/stripe` | POST | Stripe sig | Payment confirmation webhook |
| `/api/admin/dashboard` | GET | Admin | Dashboard statistics |
| `/api/admin/products` | GET, POST | Admin | List/create products |
| `/api/admin/products/[id]` | GET, PUT, DELETE | Admin | Single product CRUD |
| `/api/admin/orders` | GET | Admin | All orders (with filters) |
| `/api/admin/orders/[id]` | GET, PATCH | Admin | Order detail + status update |
| `/api/admin/shipping` | GET, POST | Admin | List/create shipping methods |
| `/api/admin/shipping/[id]` | GET, PUT, DELETE | Admin | Single shipping method CRUD |
| `/api/admin/settings` | GET, PUT | Admin | Read/update store settings |

---

## Folder Structure

```
ecommece-template/
├── site.config.json              # Store branding + config (THE customization file)
├── .env.example                  # Required environment variables template
├── .gitignore
├── next.config.ts
├── tailwind.config.ts            # Reads theme from site.config.json
├── tsconfig.json
├── package.json
├── postcss.config.js
├── components.json               # shadcn/ui config
├── PROJECT_CONTEXT.md            # This file
├── PLAN.md                       # Implementation plan
├── CHANGELOG.md                  # Change log
├── DECISIONS.md                  # Architectural decision records
│
├── prisma/
│   ├── schema.prisma             # Full database schema
│   ├── seed.ts                   # Sample data (categories, products, admin user)
│   └── migrations/               # Auto-generated
│
├── public/
│   └── images/
│       ├── logo.svg              # Default logo (replaceable)
│       └── placeholder.png       # Default product image
│
└── src/
    ├── middleware.ts              # Route protection (auth + role checks)
    │
    ├── app/
    │   ├── layout.tsx            # Root layout: providers, fonts, metadata
    │   ├── page.tsx              # Homepage
    │   ├── loading.tsx           # Global loading
    │   ├── not-found.tsx         # 404
    │   ├── error.tsx             # Error boundary
    │   ├── (auth)/               # Auth route group
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── products/
    │   │   ├── page.tsx          # Product listing
    │   │   └── [slug]/page.tsx   # Product detail
    │   ├── cart/page.tsx         # Shopping cart
    │   ├── checkout/
    │   │   ├── page.tsx          # Checkout flow
    │   │   └── success/page.tsx  # Order confirmation
    │   ├── account/
    │   │   ├── layout.tsx        # Account sidebar layout
    │   │   ├── page.tsx          # Profile
    │   │   └── orders/
    │   │       ├── page.tsx      # Order history
    │   │       └── [id]/page.tsx # Order detail
    │   ├── admin/
    │   │   ├── layout.tsx        # Admin sidebar layout
    │   │   ├── page.tsx          # Dashboard
    │   │   ├── products/
    │   │   │   ├── page.tsx      # Product table
    │   │   │   ├── new/page.tsx  # Create product
    │   │   │   └── [id]/edit/page.tsx
    │   │   ├── orders/
    │   │   │   ├── page.tsx      # Order table
    │   │   │   └── [id]/page.tsx # Order detail
    │   │   ├── shipping/
    │   │   │   └── page.tsx      # Shipping methods CRUD
    │   │   └── settings/
    │   │       └── page.tsx      # Store settings (tax, etc.)
    │   └── api/                  # All API routes (see Route Architecture above)
    │
    ├── components/
    │   ├── ui/                   # shadcn/ui generated (button, input, card, etc.)
    │   ├── layout/               # Header, Footer, MobileNav, AdminSidebar
    │   ├── products/             # ProductCard, ProductGrid, ProductImages, VariantSelector, CategoryFilter
    │   ├── cart/                 # AddToCartButton, CartItem, CartSummary
    │   ├── checkout/             # ShippingForm, OrderSummary
    │   ├── auth/                 # LoginForm, RegisterForm
    │   ├── account/              # ProfileForm, OrderCard
    │   └── admin/                # ProductForm, ProductTable, OrderTable, OrderStatusSelect, DashboardStats, ShippingMethodForm, SettingsForm
    │
    ├── lib/
    │   ├── prisma.ts             # Prisma client singleton
    │   ├── auth.ts               # NextAuth config
    │   ├── stripe.ts             # Stripe client init
    │   ├── site-config.ts        # Typed config reader
    │   ├── settings.ts           # getStoreSetting(), getAllStoreSettings()
    │   ├── utils.ts              # cn(), formatCurrency(), slugify()
    │   ├── constants.ts          # Enums and constants
    │   └── upload/               # Pluggable image upload (ADR-014)
    │       ├── index.ts          # Router — picks adapter from UPLOAD_PROVIDER
    │       ├── local.ts          # Save to /public/uploads/
    │       ├── vercel-blob.ts    # Vercel Blob adapter
    │       ├── cloudinary.ts     # Cloudinary adapter
    │       └── s3.ts             # S3 adapter
    │
    ├── hooks/
    │   ├── use-cart.ts           # Dual-mode cart (localStorage + DB)
    │   └── use-site-config.ts    # Client-side config access
    │
    ├── types/
    │   ├── index.ts              # Re-exports
    │   ├── site-config.ts        # ISiteConfig
    │   ├── product.ts            # IProduct, IVariant, ICategory
    │   ├── cart.ts               # ICartItem, ICart
    │   ├── order.ts              # IOrder, IOrderItem, TOrderStatus
    │   ├── shipping.ts           # IShippingMethod, TShippingType
    │   ├── settings.ts           # IStoreSetting
    │   └── auth.ts               # IUser, TUserRole, NextAuth augmentation
    │
    └── validators/
        ├── auth.ts               # loginSchema, registerSchema
        ├── product.ts            # createProductSchema, updateProductSchema
        ├── cart.ts               # addToCartSchema, updateCartSchema
        ├── checkout.ts           # checkoutSchema (shipping method + address)
        ├── shipping.ts           # createShippingMethodSchema, updateShippingMethodSchema
        ├── settings.ts           # updateSettingsSchema
        └── order.ts              # updateOrderStatusSchema
```

---

## Key Flows

### Cart Flow (Guest → Auth Merge)

```
Guest adds items → stored in localStorage as [{productId, variantId, quantity}]
                    ↓
Guest logs in → LoginForm.onSuccess triggers merge
                    ↓
POST /api/cart/merge → upserts all items into DB Cart
                    ↓
Clear localStorage → from now on, all ops hit /api/cart
```

### Checkout → Stripe → Order Flow

```
User clicks "Checkout" on /cart
    ↓
/checkout page — Step 1: Select shipping method
    ├── DELIVERY methods shown with prices + estimated days
    │   └── If selected → show shipping address form (or pick saved address)
    └── PICKUP methods shown with location + instructions
        └── If selected → no address needed, show pickup details
    ↓
/checkout page — Step 2: Review order summary
    ├── Cart items (name, qty, price)
    ├── Subtotal
    ├── Shipping cost (from selected method, $0 if pickup or freeAbove met)
    ├── Tax (if taxEnabled in StoreSettings, calculated from taxRate)
    └── Total
    ↓
Click "Place Order" → POST /api/checkout
    ↓
Server:
    1. Validate cart not empty
    2. Validate shipping method exists + is active
    3. Create/find Address (if delivery) — null for pickup
    4. Calculate: subtotal + shipping cost + tax → total
    5. Create Order (PENDING) with all snapshots (prices, shipping method, address)
    6. Create OrderItems (snapshot product name + price at order time)
    7. stripe.checkout.sessions.create() with line items + metadata: { orderId }
    ↓
Server returns Stripe session URL → client redirects to Stripe hosted page
    ↓
User pays on Stripe → Stripe redirects to /checkout/success?session_id=...
    ↓
Meanwhile: Stripe sends webhook to /api/webhooks/stripe
    ↓
Webhook handler: verify signature → find Order → update PENDING → CONFIRMED → clear cart
    ↓
/checkout/success: display order confirmation with items, shipping info, total
```

### Admin Auth Flow

```
Request to /admin/* → middleware.ts intercepts
    ↓
getToken() from next-auth/jwt (lightweight, no DB call)
    ↓
No token? → redirect to /login
Token but role !== ADMIN? → redirect to / (or 403)
Token + ADMIN role? → allow through
    ↓
Admin page (Server Component): getServerSession() → query Prisma directly
```

---

## Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce"

# NextAuth
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Image Upload (see ADR-014)
UPLOAD_PROVIDER="local"  # "local" | "vercel-blob" | "cloudinary" | "s3"

# Vercel Blob (if UPLOAD_PROVIDER=vercel-blob)
# BLOB_READ_WRITE_TOKEN="vercel_blob_..."

# Cloudinary (if UPLOAD_PROVIDER=cloudinary)
# CLOUDINARY_CLOUD_NAME="..."
# CLOUDINARY_API_KEY="..."
# CLOUDINARY_API_SECRET="..."

# S3 (if UPLOAD_PROVIDER=s3)
# S3_BUCKET="..."
# S3_REGION="..."
# AWS_ACCESS_KEY_ID="..."
# AWS_SECRET_ACCESS_KEY="..."
```

---

## Current State

- **Status**: v1.5.0 — Wave 5 Complete (UI polish sprint — sale badges, image zoom, stepper, swatches)
- **Last Updated**: 2026-03-18
- **Version**: v1.5.0
- **All 8 Phases Complete** (139 tasks):
  - Phase 1: Foundation (scaffold, config, database, layout)
  - Phase 2: Authentication (NextAuth.js, registration, route protection)
  - Phase 3: Products (seed data, listing, detail, API, homepage)
  - Phase 4: Shopping Cart (dual-mode, CartProvider, cart API + merge)
  - Phase 5: Checkout & Stripe (checkout API, webhook, success page)
  - Phase 6: User Account (profile, order history + timeline, addresses)
  - Phase 7: Admin Panel (dashboard, product/order/shipping/settings CRUD, image upload)
  - Phase 8: Polish (skeleton loading, error boundaries, SEO, README)
- **Wave 1**: Sidebar cart (CartSheet), guest checkout (ADR-018, userId optional), UAE defaults (AED, en-AE), order tracking (/track)
- **Testing**: 280 tests across 43 files, Vitest + React Testing Library
- **Routes**: 40+ (storefront, auth, cart, checkout, account, admin, API, SEO, tracking)
- **Design System**: Container, AuthCardLayout, AdminSidebar, CartSheet, shared constants, CSS variables, custom scrollbar
- **Theme**: Modern indigo/amber palette, dark mode toggle, CSS animations (fade-in, slide-up, scale-bounce, stagger)
- **Polish**: Hero gradient, product card overlays, checkout progress bar, footer gradient, smooth transitions
