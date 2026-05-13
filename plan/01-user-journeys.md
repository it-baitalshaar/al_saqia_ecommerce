# User Journeys

> Step-by-step flows for every user path through the application.
> Use as implementation guide AND testing checklist.
> Edge cases are called out inline with ⚠️.

---

## Journey 1: Guest Browsing → Purchase (Delivery)

The most common path. Guest browses, adds to cart, logs in at checkout, pays, receives order.

### Steps

```
1. Guest lands on homepage (/)
   → Sees: hero section, featured products, categories
   → Header shows: logo, nav (Home, Products), Cart icon (0), Login/Register

2. Guest clicks "Products" or a category
   → /products (or /products?category=clothing)
   → Sees: category filter pills, product grid (responsive: 1/2/3/4 cols)
   → Products show: thumbnail, name, price, category badge

3. Guest clicks a product
   → /products/classic-t-shirt
   → Sees: image gallery, name, price, description
   → Variant selector: size options (S/M/L), color options (Black/White/Navy)
   → Stock indicator per variant
   → "Add to Cart" button (disabled until variants selected)

   ⚠️ If product has variants, ALL variant types must be selected before add
   ⚠️ If variant is out of stock (stock = 0), show "Out of Stock" on that option

4. Guest selects Size: M, Color: Black → clicks "Add to Cart"
   → Item added to localStorage cart: [{productId, variantId, quantity: 1}]
   → Cart icon in header updates to (1)
   → Success feedback (toast or button state)

5. Guest adds more items, adjusts quantities
   → Each add updates localStorage
   → Cart icon reflects total item count

6. Guest clicks cart icon → /cart
   → Sees: list of items (image, name, variant info, unit price, quantity controls, line total)
   → Cart summary: subtotal, "Proceed to Checkout" button
   → Empty cart: "Your cart is empty" with CTA to browse products

   ⚠️ Quantity change → totals recalculate instantly (client-side)
   ⚠️ Remove item → item gone, totals update

7. Guest clicks "Proceed to Checkout"
   → NOT logged in → redirect to /login?redirect=/checkout
   → Login page shows: email/password form, link to register

8. Guest registers or logs in
   → On success: cart merge triggers
   → POST /api/cart/merge with localStorage items
   → Server upserts all items into DB Cart (higher quantity wins on conflict)
   → localStorage cart cleared
   → Redirect to /checkout

9. User on /checkout page
   → Sees two sections: left (shipping options + address), right (order summary)

   SHIPPING METHOD SELECTION:
   → Active shipping methods loaded from DB
   → Grouped: "Delivery" section, "Pickup" section
   → Each option: radio button, name, price (or "Free"), details
   → User selects "Standard Delivery — $5.00 (free above $50)"

   ⚠️ If subtotal ≥ freeAbove threshold → shipping cost shows as $0.00 / "Free"
   ⚠️ If no active shipping methods → show error, can't proceed

10. Address form appears (delivery selected)
    → If user has saved addresses: dropdown to select, or "Add new address"
    → If new: form fields: full name, line 1, line 2, city, state, postal, country
    → Default address auto-selected if exists
    → "Save this address" checkbox (checked by default)

11. Order summary updates dynamically
    → Subtotal: sum of (item price × quantity)
    → Shipping: from selected method (or $0 if free/pickup)
    → Tax: if taxEnabled in StoreSettings → subtotal × (taxRate / 100), rounded
    → Total: subtotal + shipping + tax

12. User clicks "Place Order"
    → Client validates: shipping method selected, address filled (if delivery)
    → POST /api/checkout

    SERVER SIDE:
    a. Validate cart not empty
    b. Validate shipping method exists + isActive
    c. Validate stock for ALL items (reject if any out of stock)
    d. Calculate totals server-side (NEVER trust client calculations)
    e. Create/save address if new
    f. Create Order (status: PENDING) with all snapshots
    g. Create OrderItems (snapshot product name, variant, price)
    h. Decrease stock for each item
    i. Create Stripe Checkout Session with line items + metadata: {orderId}
    j. Return Stripe session URL

    ⚠️ Stock check is atomic with order creation — prevents overselling
    ⚠️ If stock insufficient after check → return 409, list out-of-stock items

13. User redirected to Stripe hosted checkout page
    → Enters card details on Stripe's page (we never see card data)
    → Stripe handles 3D Secure, Apple Pay, Google Pay automatically

14. After payment:
    SUCCESS → Stripe redirects to /checkout/success?session_id=xxx
    CANCEL → Stripe redirects to /cart (order stays PENDING, stock reserved)

    ⚠️ Edge case: user pays but closes browser before redirect
    → Webhook still fires → order confirmed → success page works via session_id lookup

15. Stripe webhook fires → POST /api/webhooks/stripe
    → Verify signature with STRIPE_WEBHOOK_SECRET
    → Event: checkout.session.completed
    → Extract orderId from metadata
    → Update order: PENDING → CONFIRMED
    → Save stripeSessionId + stripePaymentId
    → Clear user's cart (delete all CartItems)

    ⚠️ Webhook MUST be idempotent — check if order already CONFIRMED before updating
    ⚠️ If payment fails → Stripe sends checkout.session.expired → restore stock, mark CANCELLED

16. /checkout/success page
    → Reads session_id from URL
    → Fetches order by stripeSessionId
    → Shows: "Order Confirmed!", order number, items, shipping info, total
    → Links: "View My Orders", "Continue Shopping"
```

---

## Journey 2: Registered User → Purchase (Pickup)

Returning user who picks up at store. Shorter flow — no address needed.

### Steps

```
1. User is already logged in
   → Header shows: user name dropdown, Cart icon

2. User browses, adds items to cart (same as Journey 1, steps 2-5)
   → Cart stored in DB (authenticated), not localStorage

3. User goes to /checkout
   → Shipping method selection:
   → Selects "Store Pickup — Downtown" (free)
   → Pickup details shown: address "123 Main St", instructions "Ask at counter"
   → NO address form (hidden for pickup)

4. Order summary:
   → Subtotal: $35.00
   → Shipping: $0.00 (Pickup)
   → Tax: $0.00 (if disabled)
   → Total: $35.00

5. User clicks "Place Order"
   → Same server flow as Journey 1 step 12
   → addressId = null (no shipping address for pickup)
   → shippingType = PICKUP
   → shippingCost = 0

6-7. Stripe payment + webhook (same as Journey 1 steps 13-15)

8. Order confirmation shows pickup details instead of shipping address
```

---

## Journey 3: User → View Orders & Track

User checks their order history and tracks a delivery.

### Steps

```
1. User clicks dropdown → "My Orders" → /account/orders
   → Sees: list of orders, newest first
   → Each order card: order number, date, item count, total, status badge
   → Empty state: "No orders yet" with CTA to browse products

2. User clicks an order → /account/orders/[id]
   → Server validates: user owns this order (userId match)

   ⚠️ If user doesn't own order → 404 (not 403, to avoid ID enumeration)

   DELIVERY ORDER SHOWS:
   → Status badge (e.g., "Shipped")
   → Status timeline: CONFIRMED ✓ → PROCESSING ✓ → SHIPPED ✓ → DELIVERED ○
   → Tracking number (if status ≥ SHIPPED)
   → Shipping address
   → Items list (name, variant, qty, price)
   → Price breakdown: subtotal, shipping, tax, total

   PICKUP ORDER SHOWS:
   → Status badge (e.g., "Ready for Pickup")
   → Status timeline: CONFIRMED ✓ → PROCESSING ✓ → READY_FOR_PICKUP ✓ → PICKED_UP ○
   → Pickup location + instructions
   → Items list + price breakdown

   ⚠️ User CANNOT cancel orders — must contact store via email/phone (ADR-016)
   → Show store contact info from site.config.json
```

---

## Journey 4: User → Manage Addresses

User manages saved shipping addresses.

### Steps

```
1. User goes to /account/addresses
   → Sees: list of saved addresses
   → Each address: full name, street, city/state/postal, country
   → Default address marked with badge
   → Actions: Edit, Delete, Set as Default
   → "Add New Address" button

2. User clicks "Add New Address"
   → Form: full name, line 1, line 2, city, state, postal, country
   → "Set as default" toggle
   → Submit: POST /api/account/addresses

3. User edits an address
   → Same form, prefilled
   → Submit: PUT /api/account/addresses/[id]
   → Server validates user owns this address

4. User deletes an address
   → Confirmation dialog
   → DELETE /api/account/addresses/[id]
   → Server validates user owns it

   ⚠️ Can delete any address — even if used on past orders (order has its own addressId reference)
   ⚠️ If deleting the default address, no default is set (user must pick at checkout)
```

---

## Journey 5: Admin → Manage Products

Admin creates, edits, and deletes products with variants and images.

### Steps

```
1. Admin logs in (same login page, redirected to /admin based on role)
   → /admin dashboard shows: revenue, order count, product count, customer count
   → Recent orders table
   → Sidebar: Dashboard, Products, Categories, Orders, Shipping, Settings

2. Admin clicks "Products" → /admin/products
   → Product table: image thumbnail, name, category, price, stock, status, actions
   → "Add Product" button
   → Sortable columns

3. Admin clicks "Add Product" → /admin/products/new
   → Form sections:

   BASIC INFO:
   → Name (text) → slug auto-generated, editable
   → Description (textarea)
   → Price (dollar input, converts to cents on submit)
   → Category (dropdown, from DB)
   → Active toggle (default: on)

   VARIANTS:
   → "Add Variant" button → adds row: name, value, price, stock, sku
   → Can add multiple variants
   → Remove variant (× button)
   → Example: add "Size: S" ($25, stock 10), "Size: M" ($25, stock 15)

   IMAGES:
   → File upload dropzone (or click to browse)
   → Upload via POST /api/admin/upload → returns URL
   → Preview shown after upload
   → Set primary image (for thumbnail)
   → Drag or buttons to reorder
   → Remove image (× button)

   → Submit: POST /api/admin/products (creates product + variants + images in transaction)
   → Redirect to /admin/products on success

   ⚠️ Validation: name required, price > 0, at least one image recommended
   ⚠️ Slug uniqueness checked — error if duplicate

4. Admin edits a product → /admin/products/[id]/edit
   → Same form, prefilled with existing data
   → Can add/remove/edit variants and images
   → Submit: PUT /api/admin/products/[id] (replaces variants + images in transaction)

5. Admin deletes a product
   → Confirmation dialog: "This will permanently delete the product and all its variants/images"
   → DELETE /api/admin/products/[id]
   → Cascade deletes variants + images

   ⚠️ Products referenced by existing OrderItems are safe — OrderItem has snapshots
```

---

## Journey 6: Admin → Process Orders

Admin views and processes orders through the status pipeline.

### Steps

```
1. Admin clicks "Orders" → /admin/orders
   → Order table: order number, customer, date, items, total, shipping type badge, status badge
   → Filter by: status dropdown, shipping type (All/Delivery/Pickup)
   → Click row → order detail

2. Admin clicks an order → /admin/orders/[id]
   → Full order detail:
   → Customer info (name, email)
   → Items (name, variant, qty, price, line total)
   → Price breakdown (subtotal, shipping, tax, total)
   → Shipping info (delivery address OR pickup location)
   → Status with update dropdown
   → Tracking number field (delivery only)
   → Admin notes textarea

3. DELIVERY ORDER — Admin processes:

   a. Order arrives (CONFIRMED status)
      → Admin starts preparing → selects "Processing" → status updates

   b. Order packed and shipped
      → Admin selects "Shipped"
      → Tracking number field appears — REQUIRED (ADR-017)
      → Admin enters tracking number → saves
      → Customer can now see tracking on their order page

   c. Delivery confirmed
      → Admin selects "Delivered" → final status

4. PICKUP ORDER — Admin processes:

   a. Order arrives (CONFIRMED)
      → Admin starts preparing → "Processing"

   b. Order ready
      → Admin selects "Ready for Pickup"
      → Customer sees pickup location + instructions on their order page

   c. Customer picks up
      → Admin selects "Picked Up" → final status

5. CANCELLATION:
   → Admin can cancel from any status → selects "Cancelled"
   → Confirmation dialog: "Are you sure? This cannot be undone."
   → Order marked CANCELLED

   ⚠️ Stock is NOT automatically restored on cancellation (manual admin decision)
   ⚠️ Refund is separate — admin processes via Stripe dashboard or "Refunded" status

6. STATUS VALIDATION:
   → Dropdown only shows VALID next statuses
   → Delivery order: never shows "Ready for Pickup" or "Picked Up"
   → Pickup order: never shows "Shipped" or "Delivered"
   → Uses ORDER_STATUS_TRANSITIONS map

   ⚠️ API validates transition server-side — even if client is hacked
```

---

## Journey 7: Admin → Manage Shipping Methods

Admin configures how customers receive their orders.

### Steps

```
1. Admin clicks "Shipping" → /admin/shipping
   → Table: name, type badge (Delivery/Pickup), price, free above, active toggle, actions
   → "Add Shipping Method" button
   → Warning banner if no active methods: "Checkout is disabled — no active shipping methods"

2. Admin adds delivery method:
   → Form: name, description
   → Type: Delivery (radio)
   → Price: $5.00 (input in dollars, stored as 500 cents)
   → Free above: $50.00 (optional — leave blank for never free)
   → Estimated days: "5-7 days"
   → Active: toggle on
   → Submit

3. Admin adds pickup method:
   → Form: name, description
   → Type: Pickup (radio)
   → Price: auto-set to $0 (disabled input)
   → Pickup address: "123 Main St, Downtown" (REQUIRED for pickup)
   → Pickup instructions: "Ask at counter" (optional)
   → Active: toggle on
   → Submit

4. Admin edits a method:
   → Same form, prefilled
   → Save changes

5. Admin disables a method:
   → Toggle active off → hidden from checkout immediately
   → Does not affect existing orders using this method

6. Admin deletes a method:
   → If orders reference it: prevent delete, suggest disabling instead
   → If no orders: confirmation dialog → delete

   ⚠️ Cannot delete the last active shipping method — checkout would break
```

---

## Journey 8: Admin → Configure Store Settings

Admin adjusts operational settings without touching code.

### Steps

```
1. Admin clicks "Settings" → /admin/settings
   → Structured form (NOT raw key-value):

   TAX SECTION:
   → Enable Tax: toggle (off by default)
   → Tax Rate: percentage input (e.g., 8.25)
   → Preview: "8.25% tax will be applied to all orders"

   ORDER SECTION:
   → Order Prefix: text input (e.g., "ORD")
   → Preview: "Order numbers will look like: ORD-1234"
   → Minimum Order Amount: dollar input (e.g., $10.00)
   → Preview: "Customers must order at least $10.00"

2. Admin changes tax rate to 8.25% and enables tax
   → Save → PUT /api/admin/settings
   → Next checkout will calculate: subtotal × 0.0825 = tax amount
   → Tax line appears in order summary

3. Admin changes order prefix to "SHOP"
   → Save
   → Next order created will be "SHOP-xxxx" instead of "ORD-xxxx"

   ⚠️ Existing orders keep their original numbers — only new orders use new prefix
```

---

## Edge Cases Summary

| Scenario | Expected Behavior |
|---|---|
| Guest adds item, product goes out of stock before checkout | Checkout API rejects with 409, shows which items are unavailable |
| Two users buy the last item simultaneously | First checkout succeeds, second gets 409 (stock check is atomic) |
| Product price changes between cart add and checkout | Checkout API uses CURRENT price from DB (not cart snapshot) |
| User's cart is empty when they reach checkout | Checkout API rejects, redirect to /cart with message |
| No active shipping methods | Checkout page shows error, "Place Order" disabled |
| Free shipping threshold exactly met | Shipping cost = $0 (≥ check, not >) |
| Tax enabled but rate is 0% | Tax line shows $0.00 (or hide the line entirely) |
| Admin marks delivery order "Shipped" without tracking | Form validation blocks — tracking number required (ADR-017) |
| Admin tries "Ready for Pickup" on delivery order | Dropdown doesn't show this option; API rejects if forced |
| Webhook fires before user is redirected | Order confirmed via webhook; success page still works via session_id |
| Webhook fires twice (retry) | Idempotent: check if already CONFIRMED, skip if so |
| User tries to view another user's order | Returns 404 (not 403) to prevent ID enumeration |
| Product deleted after it was ordered | Order unaffected — OrderItem has snapshots of name, price, variant |
| Admin deletes shipping method with existing orders | Prevented — must deactivate instead |
