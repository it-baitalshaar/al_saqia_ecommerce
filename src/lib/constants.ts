/**
 * Application-wide constants.
 * All status values, shipping types, roles, and transition maps.
 */

// --- Order Statuses ---

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "READY_FOR_PICKUP",
  "PICKED_UP",
  "CANCELLED",
  "REFUNDED",
] as const;

export type TOrderStatus = (typeof ORDER_STATUSES)[number];

// --- Shipping Types ---

export const SHIPPING_TYPES = ["DELIVERY", "PICKUP"] as const;

export type TShippingType = (typeof SHIPPING_TYPES)[number];

// --- User Roles ---

export const USER_ROLES = ["USER", "ADMIN"] as const;

export type TUserRole = (typeof USER_ROLES)[number];

// --- Navigation ---

export const MAIN_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
] as const;

export const FOOTER_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/cart", label: "Cart" },
] as const;

// --- Pagination ---

export const ITEMS_PER_PAGE = 12;

// --- Order Status Transitions ---
// Maps shipping type -> current status -> valid next statuses.
// Admin can cancel from any non-terminal status.
// Refund is only available after delivery/pickup is complete.

export const ORDER_STATUS_TRANSITIONS: Record<
  string,
  Record<string, readonly string[]>
> = {
  DELIVERY: {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["DELIVERED", "CANCELLED"],
    DELIVERED: ["REFUNDED"],
    READY_FOR_PICKUP: [],
    PICKED_UP: [],
    CANCELLED: [],
    REFUNDED: [],
  },
  PICKUP: {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["READY_FOR_PICKUP", "CANCELLED"],
    READY_FOR_PICKUP: ["PICKED_UP", "CANCELLED"],
    PICKED_UP: ["REFUNDED"],
    SHIPPED: [],
    DELIVERED: [],
    CANCELLED: [],
    REFUNDED: [],
  },
} as const;
