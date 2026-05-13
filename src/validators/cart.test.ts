import { describe, it, expect } from "vitest";

import { addToCartSchema, updateCartItemSchema, mergeCartSchema } from "./cart";

const VALID_CUID = "clx123abc456def789ghi";

describe("addToCartSchema", () => {
  it("accepts valid input with defaults", () => {
    const result = addToCartSchema.safeParse({ productId: VALID_CUID });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.variantId).toBeNull();
      expect(result.data.quantity).toBe(1);
    }
  });

  it("accepts input with variant and quantity", () => {
    const result = addToCartSchema.safeParse({
      productId: VALID_CUID,
      variantId: VALID_CUID,
      quantity: 3,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid productId", () => {
    const result = addToCartSchema.safeParse({ productId: "bad" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid variantId when provided", () => {
    const result = addToCartSchema.safeParse({
      productId: VALID_CUID,
      variantId: "bad",
    });
    expect(result.success).toBe(false);
  });

  it("rejects quantity of 0", () => {
    const result = addToCartSchema.safeParse({
      productId: VALID_CUID,
      quantity: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative quantity", () => {
    const result = addToCartSchema.safeParse({
      productId: VALID_CUID,
      quantity: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects float quantity", () => {
    const result = addToCartSchema.safeParse({
      productId: VALID_CUID,
      quantity: 1.5,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateCartItemSchema", () => {
  it("accepts valid positive integer", () => {
    const result = updateCartItemSchema.safeParse({ quantity: 5 });
    expect(result.success).toBe(true);
  });

  it("rejects quantity of 0", () => {
    const result = updateCartItemSchema.safeParse({ quantity: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects negative quantity", () => {
    const result = updateCartItemSchema.safeParse({ quantity: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects float quantity", () => {
    const result = updateCartItemSchema.safeParse({ quantity: 2.5 });
    expect(result.success).toBe(false);
  });
});

describe("mergeCartSchema", () => {
  it("accepts valid items array", () => {
    const result = mergeCartSchema.safeParse({
      items: [
        { productId: VALID_CUID, quantity: 2 },
        { productId: VALID_CUID, variantId: VALID_CUID, quantity: 1 },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("accepts empty items array", () => {
    const result = mergeCartSchema.safeParse({ items: [] });
    expect(result.success).toBe(true);
  });

  it("rejects invalid productId in items", () => {
    const result = mergeCartSchema.safeParse({
      items: [{ productId: "bad" }],
    });
    expect(result.success).toBe(false);
  });
});
