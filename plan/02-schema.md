# Database Schema Specification

> Canonical schema definition. The schema-engineer agent uses this to produce `prisma/schema.prisma`.
> Every field, type, constraint, relation, and default is specified here.
> All prices are integers in cents (ADR-004).

---

## Enums

### UserRole

```
USER    — Default for all registered users
ADMIN   — Store administrator, full access to admin panel
```

### OrderStatus

```
PENDING            — Order created, awaiting Stripe payment confirmation
CONFIRMED          — Payment received (via webhook)
PROCESSING         — Admin is preparing the order
SHIPPED            — Dispatched, tracking number attached (delivery only)
DELIVERED          — Customer received (delivery only)
READY_FOR_PICKUP   — Ready at pickup location (pickup only)
PICKED_UP          — Customer collected (pickup only)
CANCELLED          — Cancelled by admin
REFUNDED           — Payment refunded via Stripe
```

### ShippingType

```
DELIVERY   — Ship to customer address
PICKUP     — Customer collects from store location
```

---

## Models (12 total)

### User

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| email | String | @unique | | Login identifier |
| hashedPassword | String | | | bcrypt, 12+ rounds |
| name | String | | | Display name |
| role | UserRole | | USER | USER or ADMIN |
| createdAt | DateTime | | @default(now()) | |
| updatedAt | DateTime | @updatedAt | | |

**Relations:**
- `cart` — Cart? (one-to-one, optional — created on first cart action)
- `orders` — Order[] (one-to-many)
- `addresses` — Address[] (one-to-many)

**Notes:**
- Email is the unique login identifier
- `hashedPassword` is NEVER exposed in API responses
- Admin user seeded: `admin@example.com`, role: ADMIN

---

### Category

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| name | String | @unique | | Display name |
| slug | String | @unique | | URL-safe identifier |
| description | String? | | null | Optional description |
| image | String? | | null | Category image URL |

**Relations:**
- `products` — Product[] (one-to-many)

**Notes:**
- Flat categories only (no parent/child hierarchy — v1 decision)
- Slug generated from name via `slugify()` utility

---

### Product

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| name | String | | | Product display name |
| slug | String | @unique | | URL-safe, for /products/[slug] |
| description | String | | | Full product description |
| price | Int | | | Base price in cents ($29.99 = 2999) |
| categoryId | String | | | FK to Category |
| stock | Int | | 0 | Total stock (sum if no variants) |
| isActive | Boolean | | true | Hidden from storefront when false |
| createdAt | DateTime | | @default(now()) | |
| updatedAt | DateTime | @updatedAt | | |

**Relations:**
- `category` — Category (many-to-one, FK: categoryId)
- `variants` — ProductVariant[] (one-to-many, cascade delete)
- `images` — ProductImage[] (one-to-many, cascade delete)

**Indexes:**
- `@@index([categoryId])` — filter products by category
- `@@index([isActive])` — filter active products

**Notes:**
- `price` is the base price; variants can override with their own price
- `stock` is a convenience field; when variants exist, variant stock is authoritative
- Slug must be unique — admin form auto-generates from name, allows editing

---

### ProductVariant

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| productId | String | | | FK to Product |
| name | String | | | Variant type: "Size", "Color" |
| value | String | | | Variant option: "M", "Red" |
| price | Int | | | Price in cents (overrides base product price) |
| stock | Int | | 0 | Stock for this specific variant |
| sku | String? | | null | Optional SKU code |

**Relations:**
- `product` — Product (many-to-one, FK: productId, onDelete: Cascade)

**Unique constraint:**
- `@@unique([productId, name, value])` — no duplicate "Size: M" on same product

**Notes:**
- Flat key-value pairs, NOT normalized (ADR-005)
- `price` on variant is a full price, not a diff — simplifies calculations
- If a product has variants, the customer MUST select one before adding to cart
- Example:
  ```
  Product: "Classic T-Shirt" (base price: $25.00)
  ├── { name: "Size", value: "S", price: 2500, stock: 10 }
  ├── { name: "Size", value: "M", price: 2500, stock: 15 }
  ├── { name: "Size", value: "L", price: 2500, stock: 12 }
  ├── { name: "Color", value: "Black", price: 2500, stock: 20 }
  └── { name: "Color", value: "Navy", price: 2700, stock: 8 }  ← $2 premium
  ```

---

### ProductImage

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| productId | String | | | FK to Product |
| url | String | | | Image URL (from upload adapter) |
| alt | String | | "" | Alt text for accessibility |
| position | Int | | 0 | Display order (0 = first) |
| isPrimary | Boolean | | false | Used as thumbnail in listings |

**Relations:**
- `product` — Product (many-to-one, FK: productId, onDelete: Cascade)

**Notes:**
- URL comes from pluggable upload adapter (ADR-014): local, Vercel Blob, Cloudinary, or S3
- `position` determines gallery order on product detail page
- First image (position 0) or `isPrimary = true` used as thumbnail in product cards

---

### Cart

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| userId | String | @unique | | FK to User (one cart per user) |
| createdAt | DateTime | | @default(now()) | |
| updatedAt | DateTime | @updatedAt | | |

**Relations:**
- `user` — User (one-to-one, FK: userId)
- `items` — CartItem[] (one-to-many, cascade delete)

**Notes:**
- One cart per authenticated user (guest cart is localStorage — ADR-006)
- Cart created lazily — only when first item is added after login
- Cart cleared (items deleted) after successful Stripe payment via webhook

---

### CartItem

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| cartId | String | | | FK to Cart |
| productId | String | | | FK to Product |
| variantId | String? | | null | FK to ProductVariant (null if no variants) |
| quantity | Int | | 1 | Must be ≥ 1 |

**Relations:**
- `cart` — Cart (many-to-one, FK: cartId, onDelete: Cascade)
- `product` — Product (many-to-one, FK: productId)
- `variant` — ProductVariant? (many-to-one, FK: variantId, optional)

**Unique constraint:**
- `@@unique([cartId, productId, variantId])` — prevents duplicate entries; same product with different variant = separate items

**Notes:**
- Adding same product + variant increments quantity (upsert)
- `variantId` null means product has no variants (simple product)

---

### Address

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| userId | String | | | FK to User |
| fullName | String | | | Recipient name (may differ from account) |
| line1 | String | | | Street address |
| line2 | String? | | null | Apt, suite, unit (optional) |
| city | String | | | City |
| state | String | | | State / province |
| postalCode | String | | | Postal / ZIP code |
| country | String | | | Country |
| isDefault | Boolean | | false | Auto-selected at checkout |
| createdAt | DateTime | | @default(now()) | |
| updatedAt | DateTime | @updatedAt | | |

**Relations:**
- `user` — User (many-to-one, FK: userId)
- `orders` — Order[] (one-to-many — orders reference the address used)

**Indexes:**
- `@@index([userId])` — list user's addresses

**Notes:**
- Saved per user, reusable across orders
- `isDefault` — only one per user; when set, unset previous default
- At checkout, user selects saved address or enters new one
- Address is referenced by Order (not embedded) — but order also snapshots shipping info

---

### ShippingMethod

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| name | String | | | Display name: "Standard Delivery" |
| description | String? | | null | Optional details |
| type | ShippingType | | | DELIVERY or PICKUP |
| price | Int | | 0 | Price in cents (0 for free/pickup) |
| freeAbove | Int? | | null | Free if subtotal ≥ this (cents). null = never free by threshold |
| estimatedDays | String? | | null | e.g., "5-7 days" (delivery only) |
| pickupAddress | String? | | null | Physical address (pickup only) |
| pickupInstructions | String? | | null | e.g., "Ring bell #3" (pickup only) |
| isActive | Boolean | | true | Inactive methods hidden from checkout |
| position | Int | | 0 | Display order at checkout |
| createdAt | DateTime | | @default(now()) | |
| updatedAt | DateTime | @updatedAt | | |

**Relations:**
- `orders` — Order[] (one-to-many)

**Notes:**
- Admin-managed via `/admin/shipping` (ADR-011)
- DELIVERY type: `price`, `freeAbove`, `estimatedDays` are relevant
- PICKUP type: `pickupAddress`, `pickupInstructions` are relevant; price is 0
- Must have at least 1 active shipping method for checkout to work
- `position` controls display order at checkout

**Seed data:**
```
Standard Delivery  — DELIVERY, $5.00 (500), free above $50.00 (5000), "5-7 days"
Express Delivery   — DELIVERY, $12.00 (1200), no freeAbove, "1-2 days"
Store Pickup       — PICKUP, $0 (0), address: "123 Main St, Downtown", instructions: "Ask at counter"
```

---

### StoreSettings

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| key | String | @unique | | Setting identifier |
| value | String | | | Setting value (always stored as string, parsed by helper) |
| updatedAt | DateTime | @updatedAt | | |

**No relations** — standalone key-value table.

**Seed data:**

| key | value | Description | Parsed type |
|---|---|---|---|
| `taxRate` | `"0"` | Tax percentage (e.g., "8.25" = 8.25%) | Float |
| `taxEnabled` | `"false"` | Whether to apply tax at checkout | Boolean |
| `orderPrefix` | `"ORD"` | Prefix for display order numbers | String |
| `minOrderAmount` | `"0"` | Minimum order total in cents (0 = no min) | Int |

**Access pattern:**
- `getStoreSetting(key)` — returns parsed value from `src/lib/settings.ts`
- `getAllStoreSettings()` — returns all settings as typed object
- Use React `cache()` for request-level deduplication

**Notes:**
- Admin-managed via `/admin/settings` (ADR-012)
- Key-value pattern is extensible without schema migrations
- Helper function parses string values to correct types

---

### Order

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| orderNumber | String | @unique | | Display number: "ORD-4821" |
| userId | String | | | FK to User |
| addressId | String? | | null | FK to Address (null for pickup) |
| shippingMethodId | String | | | FK to ShippingMethod |
| shippingType | ShippingType | | | DELIVERY or PICKUP (denormalized) |
| status | OrderStatus | | PENDING | Current order status |
| subtotal | Int | | | Sum of item prices, in cents |
| shippingCost | Int | | | Shipping charge, in cents (0 for pickup/free) |
| tax | Int | | 0 | Tax amount, in cents |
| total | Int | | | subtotal + shippingCost + tax, in cents |
| shippingSnapshot | Json | | | Snapshot of shipping method at order time |
| trackingNumber | String? | | null | Required when status = SHIPPED (ADR-017) |
| adminNotes | String? | | null | Internal notes, not shown to customer |
| stripeSessionId | String? | @unique | null | Stripe Checkout Session ID |
| stripePaymentId | String? | | null | Stripe Payment Intent ID |
| createdAt | DateTime | | @default(now()) | |
| updatedAt | DateTime | @updatedAt | | |

**Relations:**
- `user` — User (many-to-one, FK: userId)
- `address` — Address? (many-to-one, FK: addressId, optional)
- `shippingMethod` — ShippingMethod (many-to-one, FK: shippingMethodId)
- `items` — OrderItem[] (one-to-many, cascade delete)

**Indexes:**
- `@@index([userId])` — list user's orders
- `@@index([status])` — admin filter by status

**Notes:**
- `orderNumber` generated: `{orderPrefix}-{sequential or random}` using StoreSettings prefix
- `addressId` is null for PICKUP orders — no shipping address needed
- `shippingType` denormalized from ShippingMethod for quick filtering without join
- `shippingSnapshot` captures method name + type + price at order time (immune to future changes)
- `trackingNumber` must be provided when transitioning to SHIPPED (ADR-017)
- `adminNotes` only visible in admin panel, never in customer-facing API
- `stripeSessionId` links to Stripe for webhook matching
- All money fields (`subtotal`, `shippingCost`, `tax`, `total`) are Int cents

**Order number generation:**
```
prefix = getStoreSetting("orderPrefix")  // "ORD"
number = sequential counter or random 4-digit
result = "ORD-4821"
```

---

### OrderItem

| Field | Type | Constraints | Default | Notes |
|---|---|---|---|---|
| id | String | @id @default(cuid()) | auto | |
| orderId | String | | | FK to Order |
| productId | String | | | FK to Product (for reference, not live data) |
| variantId | String? | | null | FK to ProductVariant (optional) |
| quantity | Int | | | Number ordered |
| price | Int | | | Unit price at order time, in cents (SNAPSHOT) |
| productName | String | | | Product name at order time (SNAPSHOT) |
| variantName | String? | | null | e.g., "Size" (SNAPSHOT) |
| variantValue | String? | | null | e.g., "M" (SNAPSHOT) |

**Relations:**
- `order` — Order (many-to-one, FK: orderId, onDelete: Cascade)
- `product` — Product (many-to-one, FK: productId)
- `variant` — ProductVariant? (many-to-one, FK: variantId, optional)

**Notes:**
- SNAPSHOTS are critical: `productName`, `price`, `variantName`, `variantValue` are copied at order time
- If the product is later renamed, deleted, or repriced, the order record is unaffected
- `price` is the unit price (not line total); line total = `price * quantity`
- `productId` and `variantId` are kept as references but the snapshot fields are authoritative

---

## Relationship Summary

```
User (1) ──── (0..1) Cart
User (1) ──── (*)    Order
User (1) ──── (*)    Address

Category (1) ──── (*) Product

Product (1) ──── (*) ProductVariant    [cascade delete]
Product (1) ──── (*) ProductImage      [cascade delete]
Product (1) ──── (*) CartItem
Product (1) ──── (*) OrderItem

Cart (1) ──── (*) CartItem             [cascade delete]

CartItem (*) ──── (0..1) ProductVariant

ShippingMethod (1) ──── (*) Order

Address (1) ──── (*) Order             [addressId nullable for pickup]

Order (1) ──── (*) OrderItem           [cascade delete]
OrderItem (*) ──── (0..1) ProductVariant
```

---

## Order Status Transitions

Enforced in code via `ORDER_STATUS_TRANSITIONS` constant.

### Delivery Orders

```
PENDING → CONFIRMED           (webhook: payment received)
CONFIRMED → PROCESSING        (admin: start preparing)
PROCESSING → SHIPPED          (admin: dispatched, tracking number REQUIRED)
SHIPPED → DELIVERED            (admin: customer received)
```

### Pickup Orders

```
PENDING → CONFIRMED           (webhook: payment received)
CONFIRMED → PROCESSING        (admin: start preparing)
PROCESSING → READY_FOR_PICKUP (admin: ready at location)
READY_FOR_PICKUP → PICKED_UP  (admin: customer collected)
```

### Both Types

```
Any status → CANCELLED         (admin only — ADR-016)
DELIVERED → REFUNDED           (admin only)
PICKED_UP → REFUNDED           (admin only)
```

### Transition Map (for code)

```typescript
const ORDER_STATUS_TRANSITIONS: Record<string, Record<string, OrderStatus[]>> = {
  DELIVERY: {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["DELIVERED", "CANCELLED"],
    DELIVERED: ["REFUNDED"],
  },
  PICKUP: {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["READY_FOR_PICKUP", "CANCELLED"],
    READY_FOR_PICKUP: ["PICKED_UP", "CANCELLED"],
    PICKED_UP: ["REFUNDED"],
  },
};
```

---

## Cascade Rules

| Parent | Child | On Delete |
|---|---|---|
| Product | ProductVariant | Cascade |
| Product | ProductImage | Cascade |
| Cart | CartItem | Cascade |
| Order | OrderItem | Cascade |
| User | Cart | Cascade |
| User | Address | Cascade |
| User | Order | SetNull (preserve order history if user deleted) |

---

## Indexes Summary

| Model | Index | Purpose |
|---|---|---|
| Product | `categoryId` | Filter by category |
| Product | `isActive` | Filter storefront products |
| Address | `userId` | List user's addresses |
| Order | `userId` | List user's orders |
| Order | `status` | Admin filter by status |

## Unique Constraints Summary

| Model | Fields | Purpose |
|---|---|---|
| User | `email` | One account per email |
| Category | `name` | No duplicate category names |
| Category | `slug` | URL-safe unique identifier |
| Product | `slug` | URL-safe unique identifier |
| Cart | `userId` | One cart per user |
| CartItem | `[cartId, productId, variantId]` | No duplicate items |
| ProductVariant | `[productId, name, value]` | No duplicate variant options |
| StoreSettings | `key` | One value per setting key |
| Order | `orderNumber` | Unique display number |
| Order | `stripeSessionId` | Link to Stripe session |
