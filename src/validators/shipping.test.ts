import { describe, it, expect } from "vitest";

import { createShippingMethodSchema, updateShippingMethodSchema } from "./shipping";

describe("createShippingMethodSchema", () => {
  it("accepts valid delivery method", () => {
    const result = createShippingMethodSchema.safeParse({
      name: "Standard Delivery",
      type: "DELIVERY",
      price: 500,
      estimatedDays: "5-7 days",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid pickup method", () => {
    const result = createShippingMethodSchema.safeParse({
      name: "Store Pickup",
      type: "PICKUP",
      pickupAddress: "123 Main St",
      pickupInstructions: "Ask at counter",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.price).toBe(0);
    }
  });

  it("rejects empty name", () => {
    const result = createShippingMethodSchema.safeParse({
      name: "",
      type: "DELIVERY",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid type", () => {
    const result = createShippingMethodSchema.safeParse({
      name: "Test",
      type: "INVALID",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative price", () => {
    const result = createShippingMethodSchema.safeParse({
      name: "Test",
      type: "DELIVERY",
      price: -100,
    });
    expect(result.success).toBe(false);
  });

  it("accepts freeAbove as null", () => {
    const result = createShippingMethodSchema.safeParse({
      name: "Express",
      type: "DELIVERY",
      price: 1200,
      freeAbove: null,
    });
    expect(result.success).toBe(true);
  });
});

describe("updateShippingMethodSchema", () => {
  it("accepts partial update", () => {
    const result = updateShippingMethodSchema.safeParse({ name: "Updated" });
    expect(result.success).toBe(true);
  });

  it("accepts empty object", () => {
    const result = updateShippingMethodSchema.safeParse({});
    expect(result.success).toBe(true);
  });
});
