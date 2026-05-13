import { describe, it, expect, beforeEach } from "vitest";

import {
  getGuestCart,
  setGuestCart,
  clearGuestCart,
  guestItemsToCartItems,
} from "./cart-storage";

import type { IGuestCartItem } from "@/types/cart";

const MOCK_GUEST_ITEM: IGuestCartItem = {
  productId: "prod-1",
  variantId: "var-1",
  quantity: 2,
  productName: "Test Product",
  productSlug: "test-product",
  productPrice: 2500,
  productImage: "/img.jpg",
  variantName: "Color",
  variantValue: "Black",
  variantPrice: 2700,
};

describe("cart-storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("getGuestCart returns empty array when nothing stored", () => {
    expect(getGuestCart()).toEqual([]);
  });

  it("setGuestCart stores items in localStorage", () => {
    setGuestCart([MOCK_GUEST_ITEM]);
    const stored = JSON.parse(localStorage.getItem("guest-cart") ?? "[]");
    expect(stored).toHaveLength(1);
    expect(stored[0].productId).toBe("prod-1");
  });

  it("getGuestCart retrieves stored items", () => {
    setGuestCart([MOCK_GUEST_ITEM]);
    const items = getGuestCart();
    expect(items).toHaveLength(1);
    expect(items[0].productName).toBe("Test Product");
  });

  it("clearGuestCart removes stored cart", () => {
    setGuestCart([MOCK_GUEST_ITEM]);
    clearGuestCart();
    expect(getGuestCart()).toEqual([]);
  });

  it("getGuestCart returns empty on invalid JSON", () => {
    localStorage.setItem("guest-cart", "invalid-json");
    expect(getGuestCart()).toEqual([]);
  });
});

describe("guestItemsToCartItems", () => {
  it("maps guest items to ICartItem shape", () => {
    const items = guestItemsToCartItems([MOCK_GUEST_ITEM]);
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe("prod-1:var-1");
    expect(items[0].product.name).toBe("Test Product");
    expect(items[0].variant?.name).toBe("Color");
    expect(items[0].variant?.price).toBe(2700);
  });

  it("handles items without variant", () => {
    const noVariant: IGuestCartItem = {
      ...MOCK_GUEST_ITEM,
      variantId: null,
      variantName: null,
      variantValue: null,
      variantPrice: null,
    };
    const items = guestItemsToCartItems([noVariant]);
    expect(items[0].id).toBe("prod-1:none");
    expect(items[0].variant).toBeNull();
  });
});
