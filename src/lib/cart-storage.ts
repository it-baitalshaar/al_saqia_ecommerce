/**
 * Guest cart localStorage helpers.
 * Isolated from the CartProvider for testability.
 */

import type { ICartItem, IGuestCartItem } from "@/types/cart";

const CART_STORAGE_KEY = "guest-cart";

export function getGuestCart(): IGuestCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as IGuestCartItem[]) : [];
  } catch {
    return [];
  }
}

export function setGuestCart(items: IGuestCartItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function clearGuestCart(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_STORAGE_KEY);
}

/**
 * Convert guest cart items to the standard ICartItem shape.
 * Guest items use a synthesized ID: `${productId}:${variantId ?? "none"}`.
 */
export function guestItemsToCartItems(items: IGuestCartItem[]): ICartItem[] {
  return items.map((item) => ({
    id: `${item.productId}:${item.variantId ?? "none"}`,
    productId: item.productId,
    variantId: item.variantId,
    quantity: item.quantity,
    product: {
      name: item.productName,
      slug: item.productSlug,
      price: item.productPrice,
      image: item.productImage,
    },
    variant: item.variantName
      ? {
          name: item.variantName,
          value: item.variantValue ?? "",
          price: item.variantPrice ?? item.productPrice,
        }
      : null,
  }));
}
