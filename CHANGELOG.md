# Changelog — Ecommerce Template

All notable changes to this project will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/).

---

## [Unreleased]

### Added
- WhatsApp webhook support with inbound message storage, basic auto-replies, and Stripe checkout confirmation messages.
- WhatsApp environment placeholders in `.env.example` for Meta access token, phone number ID, and verify token.

### Fixed
- Category navigation now falls back to an empty category list during local development when the database connection is unavailable.

---

## [1.5.0] — 2026-03-18

### Added — Wave 5: UI Polish Sprint
- **Sale pricing**: compareAtPrice field on Product for strikethrough pricing
- **Product card badges**: SALE badge (red, -X% with flame), NEW badge (emerald with sparkles), stock urgency ("Only X left!" in orange)
- **Image zoom**: click-to-zoom modal with dark background, image counter overlay, dot navigation, zoom-in cursor hint
- **Checkout stepper**: visual circle-line-checkmark progress indicator replacing text arrows
- **Color swatches**: Color variant buttons show colored circles (maps color names to CSS colors)
- **4 products on sale**: Wireless Headphones, Running Shoes, Smart Watch, Canvas Backpack with compareAtPrice

---

## [1.4.0] — 2026-03-18

### Added — Wave 4: Admin Featured Control, Font Upgrade, Tests
- **`isFeatured` field** on Product model (admin-controlled via product form toggle)
- **Homepage**: "Featured Products" now uses `isFeatured: true` query (admin decides). "New Arrivals" stays automatic (newest by date).
- **Font upgrade**: Inter → DM Sans (clean, modern geometric sans-serif with premium ecommerce feel)
- **18 new tests** for Wave 3 components: SearchBar, HeroBanner, TrustBadges, CategoryShowcase, ProductCarousel, SortDropdown

---

## [1.3.0] — 2026-03-18

### Added — Wave 3: Complete Layout Redesign (Amazon/Noon Inspired)
- **Header redesign**: 2-tier layout — Tier 1 (logo + full-width SearchBar + actions), Tier 2 (CategoryNav with horizontal DB-driven category links)
- **SearchBar component**: search input that navigates to /products?search=, shared between header and products page
- **Homepage redesign**: HeroBanner (gradient + animated entrance + dual CTAs), CategoryShowcase (image cards from DB), ProductCarousel (horizontal scroll), TrustBadges (delivery/payment/returns), newsletter CTA section, featured products grid on muted background
- **Products page redesign**: sidebar category filter (desktop) + sort dropdown (newest/price/name) + search integration + mobile category pills + active filter badges + clear all
- **Product detail**: RelatedProducts section ("You May Also Like" — same category carousel)
- **Footer redesign**: 4-column layout (About, Shop, Customer Service, Contact), Track Order link, gradient background
- **Category images**: seed data updated with picsum.photos images for CategoryShowcase
- **9 new components**: SearchBar, CategoryNav, HeroBanner, CategoryShowcase, ProductCarousel, TrustBadges, SortDropdown, RelatedProducts

---

## [1.2.0] — 2026-03-18

### Added — Wave 2: UI/UX Polish, Animations, Theme
- **Brand color palette**: replaced pure grayscale with modern indigo (primary) + warm amber (accent) using oklch. Both light and dark modes redesigned.
- **Dark mode toggle**: ThemeProvider (next-themes) + Sun/Moon toggle in header
- **CSS animations**: fade-in, slide-up, scale-in, scale-bounce keyframes + stagger delay utilities
- **Homepage hero**: gradient background with radial overlay, gradient text on store name, staggered entrance animations
- **Product cards**: hover overlay with "Quick View" label, lift translation, scaled zoom, price in primary color
- **Product grid**: staggered slide-up animation on cards
- **Success page**: animated emerald checkmark with scale-bounce
- **Checkout**: progress indicator (Contact → Shipping → Payment) with active step highlighting
- **Footer**: gradient background
- **Global**: smooth scrolling, transition-colors on all interactive elements, improved breadcrumbs

---

## [1.1.0] — 2026-03-18

### Added — Wave 1: Sidebar Cart, Guest Checkout, UAE Config, Order Tracking
- **Schema migration**: Order.userId now optional, added guestEmail + guestPhone fields, @@index([guestEmail])
- **ADR-018**: Guest Checkout Allowed (supersedes ADR-015)
- **UAE config**: currency AED, locale en-AE, +971 contact, postalCode optional
- **Sidebar cart** (`CartSheet.tsx`): Sheet sliding from right on cart icon, items + quantity controls + checkout link
- **Guest checkout**: session optional in checkout API, dual cart path (DB for auth, body for guest), guest email/phone fields on checkout page
- **Order tracking** (`/track`): lookup by order number + email, shows status timeline + items + totals
- **GuestCartClearer**: clears localStorage after successful checkout
- **Success page**: guest-specific "Create account" CTA + "Track Order" link

---

## [1.0.0] — 2026-03-18

### Added — Phase 8: Polish & Finalize
- **Skeleton loading** — 7 loading.tsx files for products, product detail, account, admin sections
- **Error boundaries** — 4 section-level error.tsx (products, checkout, account, admin) with contextual messages
- **SEO** — dynamic sitemap.ts (products + categories), robots.ts (disallow admin/account/api)
- **README.md** — complete documentation (overview, setup, customization, deployment, structure)
- **Version 1.0.0** — all 8 phases complete, 139 tasks done, 280 tests, 37+ routes

### Added — Phase 7: Admin Panel
- **Admin layout** — sidebar nav (Dashboard, Products, Orders, Shipping, Settings) with icons, active state, mobile horizontal nav. ADMIN role gate.
- **Dashboard** — stat cards (revenue, orders, products, customers), recent orders table with aggregate Prisma queries
- **Image upload** — pluggable adapter system (ADR-014): local adapter (public/uploads/, UUID, type+size validation), stubs for Vercel Blob/Cloudinary/S3
- **Product CRUD** — ProductTable (thumbnail, status, edit/delete), ProductForm (react-hook-form, dynamic variant+image field arrays, file upload), API with $transaction for create/update. Pages: list, new, edit.
- **Order management** — OrderStatusSelect (valid transitions only per ADR-013, tracking for SHIPPED, confirm destructive), orders table with filters, order detail with items/totals/shipping. API with transition validation.
- **Shipping methods** — ShippingMethodForm (conditional fields per type), table with warning for no active methods, API CRUD with delete protection (prevents if orders reference).
- **Store settings** — SettingsForm (tax toggle+rate, order prefix, min amount), API GET/PUT with bulk upsert.

### Added — Phase 6: User Account
- **`src/app/account/layout.tsx`** — Account layout with sidebar nav (Profile, Orders, Addresses), responsive horizontal tabs on mobile
- **`src/validators/account.ts`** — profileUpdateSchema, passwordChangeSchema (with confirm match refine). 9 test cases.
- **`src/components/account/ProfileForm.tsx`** — Profile edit (name/email) + password change section. 4 test cases.
- **`src/app/account/page.tsx`** — Server Component fetching user data, renders ProfileForm
- **`src/app/api/account/profile/route.ts`** — PUT profile update (409 duplicate email) + password change (bcrypt verify). 6 test cases.
- **`src/components/account/OrderCard.tsx`** — Order number, date, status badge, item count, total, link. 4 test cases.
- **`src/components/account/OrderTimeline.tsx`** — Visual status steps adapting to delivery vs pickup flow. 4 test cases.
- **`src/app/account/orders/page.tsx`** — Order list newest first, empty state with CTA
- **`src/app/account/orders/[id]/page.tsx`** — Order detail with ownership check (404), items, totals, timeline, tracking, store contact (ADR-016)
- **`src/validators/address.ts`** — Re-exports addressSchema from checkout, adds isDefault. 3 test cases.
- **`src/components/account/AddressCard.tsx`** — Address display with edit/delete/set-default. 4 test cases.
- **`src/app/account/addresses/page.tsx`** — Client page fetching addresses, delete + set-default handlers
- **`src/app/api/account/addresses/route.ts`** — GET/POST with default handling. 6 test cases.
- **`src/app/api/account/addresses/[id]/route.ts`** — PUT/DELETE with ownership validation. 6 test cases.

### Added — Phase 5: Checkout & Stripe
- **`src/types/order.ts`** + **`src/types/shipping.ts`** — IOrder, IOrderItem, IShippingMethod types
- **`src/validators/checkout.ts`** — addressSchema (7 fields), checkoutSchema. 9 test cases.
- **`src/validators/shipping.ts`** — createShippingMethodSchema, updateShippingMethodSchema. 8 test cases.
- **`src/validators/order.ts`** — updateOrderStatusSchema with ORDER_STATUS_TRANSITIONS + tracking number for SHIPPED. 8 test cases.
- **`src/lib/stripe.ts`** — Server-side Stripe client singleton with env validation
- **`src/app/api/shipping/route.ts`** — GET active shipping methods (public). 3 test cases.
- **`src/app/api/checkout/route.ts`** — POST: validates cart+shipping+address, calculates subtotal/shipping/tax, creates order+items in $transaction with snapshots, creates Stripe Checkout Session. 7 test cases.
- **`src/app/api/webhooks/stripe/route.ts`** — Handles checkout.session.completed: PENDING→CONFIRMED, saves Stripe IDs, clears cart. Idempotent. 5 test cases.
- **`src/components/checkout/ShippingMethodSelector.tsx`** — Groups by type, radio selection, free threshold display. 5 test cases.
- **`src/components/checkout/AddressForm.tsx`** — react-hook-form + Zod, 7 fields, aria-describedby. 3 test cases.
- **`src/components/checkout/OrderSummary.tsx`** — Items, subtotal, shipping, tax, total. 4 test cases.
- **`src/app/checkout/page.tsx`** — Auth-protected client page, shipping selection + address form + order summary + Place Order → Stripe redirect
- **`src/app/checkout/success/page.tsx`** — Server Component, fetches order by stripeSessionId, shows confirmation

### Added — Phase 4: Shopping Cart
- **`src/types/cart.ts`** — ICartItem, ICart, IGuestCartItem, IAddToCartProduct, ICartContext types
- **`src/validators/cart.ts`** — addToCartSchema, updateCartItemSchema, mergeCartSchema (14 test cases)
- **`src/app/api/cart/route.ts`** — GET (fetch cart), POST (add item with upsert). Auth via getServerSession. 8 test cases.
- **`src/app/api/cart/[itemId]/route.ts`** — PATCH (update qty), DELETE (remove). Ownership validation. 8 test cases.
- **`src/app/api/cart/merge/route.ts`** — POST batch merge guest items to DB (higher quantity wins). 5 test cases.
- **`src/lib/cart-storage.ts`** — localStorage helpers: get/set/clear guest cart, map to ICartItem. 7 test cases.
- **`src/components/providers/CartProvider.tsx`** — Dual-mode cart state (guest localStorage + auth API), merge-on-login via session status watching, context provider for entire app
- **`src/hooks/use-cart.ts`** — Thin context consumer hook exposing items, itemCount, subtotal, addItem, removeItem, updateQuantity, clearCart
- **`src/components/cart/AddToCartButton.tsx`** — Validates variant selection (Select Options / Out of Stock / Add to Cart), loading state, toast success. 5 test cases.
- **`src/components/products/ProductActions.tsx`** — Client wrapper lifting VariantSelector state, picks price-determining variant. 4 test cases.
- **`src/components/cart/CartItemRow.tsx`** — Product image, name, variant, price, quantity +/- controls, remove, line total. 7 test cases.
- **`src/components/cart/CartSummary.tsx`** — Subtotal, item count, checkout/continue links. 4 test cases.
- **`src/app/cart/page.tsx`** + **`layout.tsx`** — Client page with useCart, loading skeleton, empty state, two-column layout
- **`src/components/cart/CartBadge.tsx`** — Client component reading itemCount from useCart context. 2 test cases.

### Changed — Phase 4: Shopping Cart
- **`src/app/layout.tsx`** — Wrapped app with CartProvider inside AuthProvider
- **`src/app/products/[slug]/page.tsx`** — Replaced disabled Add to Cart placeholder with ProductActions component
- **`src/components/layout/Header.tsx`** — Replaced hardcoded INITIAL_CART_COUNT with CartBadge client component

### Added — Phase 3: Products
- **`src/types/product.ts`** — ICategory, IProductImage, IVariant, IProduct, IProductWithDetails, IProductCard types. Variant price is full price (not diff), priceDiff computed in UI.
- **`src/validators/product.ts`** — createProductSchema, updateProductSchema, productQuerySchema (Zod v4 with z.int(), z.cuid(), z.coerce). 17 test cases.
- **`prisma/seed.ts`** + **`prisma/seed-data.ts`** — Seed script: admin user, 5 categories, 10 products with variants+images (picsum.photos), 3 shipping methods, 4 store settings. Idempotent via upsert/deleteMany.
- **`src/components/products/CategoryFilter.tsx`** — Server Component, pill links with "All" + categories, URL-based filtering. 4 test cases.
- **`src/components/products/ProductCard.tsx`** — Server Component, next/image + Badge + formatCurrency, link to detail. 6 test cases.
- **`src/components/products/ProductGrid.tsx`** — Responsive 1-4 col grid with empty state. 3 test cases.
- **`src/app/products/page.tsx`** — Server Component with `await searchParams` (Next.js 16), Prisma query, category filter, pagination.
- **`src/components/products/ProductImages.tsx`** — Client Component, main image + thumbnails, click to swap. 5 test cases.
- **`src/components/products/VariantSelector.tsx`** — Client Component, groups by name, selectable chips, stock status, priceDiff display. 8 test cases.
- **`src/app/products/[slug]/page.tsx`** — Server Component with `await params`, React cache() dedup, generateMetadata, breadcrumb, two-column layout.
- **`src/app/api/products/route.ts`** — GET with Zod-validated query params, category/search filtering, pagination metadata. 7 test cases.

### Changed — Phase 3: Products
- **`src/app/page.tsx`** — Homepage now queries Prisma for latest 4 products (ProductGrid) and all categories with product counts (Card links)
- **`next.config.ts`** — Added picsum.photos to remote image patterns
- **`prisma.config.ts`** — Added seed configuration (`npx tsx prisma/seed.ts`)
- **`package.json`** — Added tsx dev dependency, db:seed script

### Added — Custom Scrollbar & Dropdown Styling
- **Custom scrollbar** — Thin 6px scrollbar via CSS variables (`--scrollbar-thumb`, `--scrollbar-track`, `--scrollbar-thumb-hover`), light + dark mode, Firefox (`scrollbar-width: thin`) + Chrome/Safari (`::-webkit-scrollbar`)
- **Dropdown/Select enhancements** — `shadow-lg`, `overscroll-contain`, smoother animation (`duration-150 ease-out`), `min-w-36`

### Fixed — UI Accessibility & Semantics
- **Button + Link pattern** — Added `nativeButton={false}` to all 13 `Button` components using `render={<Link>}` to suppress Base UI warning about non-native button elements
- **DropdownMenu links** — Created `DropdownMenuLinkItem` in `dropdown-menu.tsx` using `Menu.LinkItem` for navigational links (Profile, Orders, Admin in UserNav) — correct semantic for menu links vs action items
- **Form error accessibility** — Added `aria-describedby` linking error messages to inputs, `role="alert"` on server error messages in LoginForm and RegisterForm
- **MobileNav SheetTitle** — Moved interactive `<Link>` out of `<SheetTitle>` (headings shouldn't be interactive), added `sr-only` SheetTitle for dialog accessibility
- **Sheet/Dialog close buttons** — Removed nested button pattern (Button inside Close primitive), styled Close primitive directly to avoid `<button>` inside `<button>`

### Added — Testing Infrastructure
- **`vitest.config.ts`** — Vitest configuration with jsdom, `@/` path alias, setup file, coverage excludes shadcn/ui + generated code
- **`src/test/setup.ts`** — Global setup importing `@testing-library/jest-dom/vitest` matchers
- **`src/test/mocks/prisma.ts`** — Prisma client mock with `vi.mock("@/lib/prisma")`
- **`src/test/mocks/next-auth.ts`** — NextAuth mocks: `useSession`, `signIn`, `signOut`, `getToken` + fixture sessions (user + admin)
- **`src/test/helpers.tsx`** — `renderWithProviders()` with userEvent setup, `createMockRequest()` for API route testing
- **7 co-located test files** (67 test cases total):
  - `src/validators/auth.test.ts` — 13 tests for loginSchema + registerSchema
  - `src/app/api/register/route.test.ts` — 7 tests for POST registration (201, 409, 400, email normalization, password hashing)
  - `src/lib/auth.test.ts` — 10 tests for NextAuth config, authorize(), JWT/session callbacks
  - `src/middleware.test.ts` — 10 tests for route protection (/account, /admin, /api/admin, public routes)
  - `src/components/auth/LoginForm.test.tsx` — 8 tests for form rendering, validation, signIn, error display
  - `src/components/auth/RegisterForm.test.tsx` — 9 tests for form rendering, validation, fetch, auto-login, errors
  - `src/components/layout/UserNav.test.tsx` — 8 tests for loading, unauthenticated, authenticated, initials

### Added — Design System
- **`src/components/layout/Container.tsx`** — Reusable page-width container (`max-w-7xl` + responsive padding), replaces 6+ inline patterns
- **`src/components/layout/AuthCardLayout.tsx`** — Shared auth page wrapper (centered card + store icon + title/description), uses CSS variable `--header-height`
- **`--header-height: 3.5rem`** CSS custom property in `globals.css` — single source of truth for header height
- **`MAIN_NAV_LINKS`** + **`FOOTER_NAV_LINKS`** in `src/lib/constants.ts` — shared navigation config, eliminates 3 duplicated link arrays

### Changed — Design System Refactors
- **`Header.tsx`** — Uses `Container` component + `MAIN_NAV_LINKS` constant, header height via CSS variable
- **`Footer.tsx`** — Uses `Container` component + `FOOTER_NAV_LINKS` constant
- **`MobileNav.tsx`** — Uses `FOOTER_NAV_LINKS` constant with local icon mapping
- **`page.tsx`** — Homepage sections use `Container` component
- **`loading.tsx`** — Skeleton sections use `Container` component
- **`login/page.tsx`** — Reduced from 37 to 19 lines using `AuthCardLayout`
- **`register/page.tsx`** — Reduced from 37 to 19 lines using `AuthCardLayout`
- **`CLAUDE.md`** — Added Testing Rules, Design System Rules, and 3 new blockers

### Added — Phase 2: Authentication
- **`src/types/auth.ts`** — IUser interface, TUserRole type, NextAuth module augmentation (adds `id` and `role` to `session.user` and `JWT`)
- **`src/validators/auth.ts`** — Zod schemas: `loginSchema` (email, password min 8), `registerSchema` (name 2-100, email, password 8-128). Shared between client forms and server API routes.
- **`src/lib/auth.ts`** — NextAuth configuration with CredentialsProvider, JWT strategy, bcrypt password verification, `jwt` and `session` callbacks to propagate user ID and role
- **`src/app/api/auth/[...nextauth]/route.ts`** — NextAuth GET/POST handler
- **`src/app/api/register/route.ts`** — POST registration endpoint: Zod validation, duplicate email check (409), bcrypt hash (12 rounds), creates user with USER role
- **`src/components/providers/AuthProvider.tsx`** — SessionProvider wrapper for client components
- **`src/components/auth/LoginForm.tsx`** — react-hook-form + Zod resolver, signIn with credentials, error display, link to register
- **`src/components/auth/RegisterForm.tsx`** — react-hook-form + Zod resolver, POST to /api/register, auto-login on success, error display, link to login
- **`src/app/(auth)/login/page.tsx`** — Login page with Card layout, store branding
- **`src/app/(auth)/register/page.tsx`** — Register page with Card layout, store branding
- **`src/middleware.ts`** — Route protection: /account/* requires auth, /admin/* requires ADMIN role, /api/admin/* returns 401/403
- **`src/components/layout/UserNav.tsx`** — Client Component with user dropdown: initials avatar, Profile/Orders links, Admin link (if ADMIN), Sign out. Falls back to login icon when unauthenticated.

### Changed — Phase 2: Authentication
- **`src/app/layout.tsx`** — Wrapped app with AuthProvider (SessionProvider)
- **`src/components/layout/Header.tsx`** — Replaced static login icon with UserNav component
- **`src/components/layout/MobileNav.tsx`** — Now auth-aware: shows user info + Profile/Orders/Admin/Sign out when logged in, Sign in/Create account when logged out
- **`src/types/index.ts`** — Added IUser re-export from auth types

### Added — Phase 1e: Layout & Pages
- **`src/app/layout.tsx`** — Root layout with Inter font, metadata from siteConfig, Header/Footer wrapper, Toaster
- **`src/components/layout/Header.tsx`** — Server Component with sticky header, logo, desktop nav, cart icon, login link, mobile hamburger trigger
- **`src/components/layout/Footer.tsx`** — Server Component with store info, quick links, conditional contact/social links, dynamic copyright year
- **`src/components/layout/MobileNav.tsx`** — Client Component using shadcn Sheet, closes on link click
- **`src/app/page.tsx`** — Homepage with hero section (store name/description from config), featured products placeholder, categories placeholder
- **`src/app/not-found.tsx`** — Custom 404 page with "Go Home" button
- **`src/app/error.tsx`** — Client Component error boundary with "Try Again" button
- **`src/app/loading.tsx`** — Loading skeleton using shadcn Skeleton components

### Added — Phase 1a: Project Setup
- **Next.js 16** scaffolded with TypeScript, Tailwind CSS v4, App Router, `src/` directory
- **Core dependencies**: prisma, @prisma/client, next-auth@4, bcryptjs, stripe, @stripe/stripe-js, zod, react-hook-form, @hookform/resolvers, lucide-react, clsx, tailwind-merge
- **shadcn/ui** initialized with 15 components: button, input, card, dialog, dropdown-menu, table, badge, select, separator, sheet, avatar, label, textarea, skeleton, sonner
- **`docker-compose.yml`** — PostgreSQL 16 Alpine for local dev
- **`Makefile`** — Commands: setup, dev, db-up/down/reset/seed/studio/migrate, build, lint, clean
- **`.env.example`** — All required env vars documented
- **`.gitignore`** — Comprehensive ignores for Next.js, Prisma, env files, uploads
- **`site.config.json`** — Store branding config (name, theme, contact, socials, features)

### Added — Phase 1d: Database
- **`prisma/schema.prisma`** — Full Prisma schema with 3 enums (UserRole, OrderStatus, ShippingType), 12 models (User, Category, Product, ProductVariant, ProductImage, Cart, CartItem, Address, ShippingMethod, StoreSettings, Order, OrderItem). All prices as Int (cents), cascade deletes, composite unique constraints, @@map table names, and indexes on Product(categoryId, isActive), Address(userId), Order(userId, status).
- **`prisma.config.ts`** — Prisma v7 config file (auto-generated by `prisma init`), reads DATABASE_URL from env.
- **`src/lib/prisma.ts`** — Prisma client singleton using `@prisma/adapter-pg` driver adapter. Uses globalThis pattern to prevent hot-reload connection leaks in development.
- **`src/lib/settings.ts`** — Store settings helpers: `getStoreSetting(key)` returns single value, `getAllStoreSettings()` returns all as key-value record. Both wrapped with React `cache()` for request-level deduplication.
- Installed `@prisma/adapter-pg`, `pg`, `@types/pg` for Prisma v7 driver adapter pattern.

### Added — Phase 1b: Config System
- **`src/types/site-config.ts`** — ISiteConfig interface with sub-interfaces (ISiteConfigTheme, ISiteConfigContact, ISiteConfigSocials, ISiteConfigFeatures). All properties readonly.
- **`src/lib/site-config.ts`** — Typed config reader that imports site.config.json from project root and exports as `siteConfig: ISiteConfig`
- **`src/hooks/use-site-config.ts`** — Client-side hook (`useSiteConfig()`) that returns the build-time site config for use in client components

### Added — Phase 1c: Utilities & Types
- **`src/lib/utils.ts`** — Added `formatCurrency(amountInCents, currency?, locale?)` and `slugify(text)` to existing `cn()` utility. Currency defaults read from siteConfig.
- **`src/lib/constants.ts`** — ORDER_STATUSES (9 values), SHIPPING_TYPES (DELIVERY/PICKUP), USER_ROLES (USER/ADMIN), ITEMS_PER_PAGE (12), ORDER_STATUS_TRANSITIONS (valid next-status map per shipping type + current status). Includes derived types TOrderStatus, TShippingType, TUserRole.
- **`src/types/index.ts`** — Barrel re-export for all type definitions (currently re-exports site-config types)

### Added — Governance: Agents, Skills, Commit Format
- **7 custom agents** in `.claude/agents/`: plan-guardian (opus), nextjs-developer (sonnet), schema-engineer (opus), security-auditor (opus), lint-reviewer (sonnet), test-reviewer (sonnet), debugger (opus)
- **7 custom skills** in `.claude/skills/`: /pre-commit, /update-changelog, /update-context, /plan-check, /preflight, /env-check, /release-prep
- **CLAUDE.md** — Added Source of Truth section, Plan Modification Rules, Commit Format (conventional commits with types + scopes), Versioning (0.x.0 per phase → 1.0.0 release), Working Rules (stay in bounds, task planning), Agents table, Skills table, File References

### Added — Plan Directory
- **`plan/01-user-journeys.md`** — 8 complete user journeys: guest purchase (delivery), registered purchase (pickup), view/track orders, manage addresses, admin product CRUD, admin order processing, admin shipping methods, admin store settings. Includes edge cases summary table with 14 scenarios.
- **`plan/02-schema.md`** — Full Prisma-level schema specification: 12 models, 3 enums, every field with type/constraints/defaults/notes. Includes relationship summary, cascade rules, indexes, unique constraints, order status transition map with TypeScript code, and seed data specs.

### Changed — Plan Improvements
- **PLAN.md** — Added dependency graph (ASCII), version target per phase, deliverables per phase, plan references per phase, dependency metadata per phase. Progress table now includes version column.
- **PLAN.md** — Phase descriptions expanded with `Depends on`, `Deliverable`, `Tag`, `Refs` metadata (inspired by Vax execution plan pattern)
- **CLAUDE.md** — Source of Truth table and File References now include plan/ files. Agent Instructions updated to reference plan/ files when implementing.

---

## [0.3.0] - 2026-03-17

### Added — Final Architecture Decisions
- **ADR-014** — Pluggable image storage system (local /public, Vercel Blob, Cloudinary, S3). Template users pick provider via `UPLOAD_PROVIDER` env var
- **ADR-015** — No guest checkout. Auth required to checkout. Cart works for guests (localStorage), merges on login
- **ADR-016** — Order cancellation is admin-only. Users contact store via email/phone from site.config.json
- **ADR-017** — Tracking number required when admin marks delivery order as SHIPPED

### Added — New Tasks
- **Image upload system** — 6 tasks: adapter router, local adapter, Vercel Blob, Cloudinary, S3 adapters, upload API endpoint
- **Address management** — 5 tasks: address validator, address manager component, addresses page, addresses CRUD API
- **Total tasks**: 139 (was 127)

### Changed
- **site.config.json** — removed `guestCheckout` from features (no longer applicable)
- **PROJECT_CONTEXT.md** — added Image Upload System section, updated env vars with storage provider config, updated folder structure with `src/lib/upload/`
- **PLAN.md** — added Phase 7e (image upload), expanded Phase 6 with address management (6d), renumbered affected tasks
- **Order model docs** — clarified tracking number is required when status = SHIPPED

---

## [0.2.0] - 2026-03-11

### Added — Architecture Revision: Shipping & Operational Settings
- **ADR-011** — Shipping methods as DB model (not config). Admin manages delivery options + pickup locations at runtime
- **ADR-012** — Operational settings (tax, order prefix) in DB `StoreSettings` table, separate from branding config
- **ADR-013** — Order status adapts to shipping type (DELIVERY vs PICKUP flows)
- **ShippingMethod model** — supports DELIVERY (with rates, free-above threshold, estimated days) and PICKUP (with address + instructions)
- **StoreSettings model** — key-value table for admin-configurable operational settings (taxRate, taxEnabled, orderPrefix, minOrderAmount)
- **Admin shipping management** — CRUD shipping methods from admin panel (`/admin/shipping`)
- **Admin store settings** — Configure tax and order settings from admin panel (`/admin/settings`)
- **13 new tasks** in PLAN.md (127 total, up from 114)

### Changed
- **Order model** — expanded with subtotalInCents, shippingCostInCents, taxInCents, shippingSnapshot (JSON), shippingMethodId, notes. addressId now nullable (null for pickup orders)
- **OrderItem model** — now snapshots productName + variantInfo (immutable after order)
- **OrderStatus enum** — expanded: added CONFIRMED, READY_FOR_PICKUP, PICKED_UP, REFUNDED. Delivery and pickup have separate status flows
- **Checkout flow** — now includes shipping method selection step, conditional address form (delivery only), dynamic tax calculation
- **Webhook** — now transitions PENDING → CONFIRMED (was PROCESSING)
- **Admin order management** — shows shipping type, validates status transitions by shipping type, admin notes field added
- **Configuration layers** — clarified: site.config.json (branding, static) vs DB tables (operational, runtime)

### Added — CLAUDE.md
- **CLAUDE.md** — Project rules file with enforced code style, architecture rules, component rules, security rules, tracking mandates, agent instructions, file organization, and review blockers

---

## [0.1.0] - 2026-03-11

### Added — Planning & Documentation
- **PROJECT_CONTEXT.md** — Full architectural context: design philosophy, tech stack, customization layer, database schema with ER diagram, route architecture (public/auth/user/admin/API), folder structure, key flows (cart merge, checkout→Stripe→order, admin auth)
- **PLAN.md** — 8-phase implementation plan with 114 tasks, verification checklists per phase, progress tracking table
- **CHANGELOG.md** — This file, following Keep a Changelog format
- **DECISIONS.md** — 10 Architectural Decision Records (ADRs)

### Decisions Documented (ADRs)
| ADR | Decision |
|-----|----------|
| 001 | Next.js App Router over Pages Router |
| 002 | NextAuth.js over Custom Auth |
| 003 | Stripe Checkout Sessions over Payment Intents |
| 004 | Prices as Integers (cents) |
| 005 | Flat Product Variants over Normalized |
| 006 | Dual-Mode Cart (localStorage + DB) |
| 007 | Server Components for Data, No Internal API Roundtrip |
| 008 | site.config.json over Env Vars for Branding |
| 009 | shadcn/ui over Full Component Library |
| 010 | Zod for Shared Validation |

### Architecture Defined
- **Database**: 10 models (User, Category, Product, ProductVariant, ProductImage, Cart, CartItem, Address, Order, OrderItem) with relationships, constraints, cascade rules
- **Routes**: 6 public pages, 2 auth pages, 3 user pages, 6 admin pages, 13 API endpoints
- **Auth Flow**: NextAuth credentials → JWT with role → middleware protection → getServerSession in pages
- **Cart Flow**: localStorage (guest) → DB (auth) → merge on login
- **Checkout Flow**: shipping form → create Order (PENDING) → Stripe Checkout Session → webhook → PROCESSING
- **Config**: site.config.json → Tailwind theme + metadata + branding — swap file to rebrand

---

## Version History

| Version | Date       | Summary                                                        |
| ------- | ---------- | -------------------------------------------------------------- |
| 0.3.0   | 2026-03-17 | Final decisions: pluggable images, no guest checkout, admin-only cancel, required tracking |
| 0.2.0   | 2026-03-11 | Architecture revision: shipping methods, store settings, order status flows |
| 0.1.0   | 2026-03-11 | Planning complete — all docs created                           |
| 0.0.0   | 2026-03-11 | Project directory created                                      |
