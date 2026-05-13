import { describe, it, expect } from "vitest";

import { updateOrderStatusSchema } from "./order";

describe("updateOrderStatusSchema", () => {
  it("accepts valid delivery transition PENDING → CONFIRMED", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "CONFIRMED",
      currentStatus: "PENDING",
      shippingType: "DELIVERY",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid pickup transition PROCESSING → READY_FOR_PICKUP", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "READY_FOR_PICKUP",
      currentStatus: "PROCESSING",
      shippingType: "PICKUP",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid delivery transition PENDING → SHIPPED", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "SHIPPED",
      currentStatus: "PENDING",
      shippingType: "DELIVERY",
    });
    expect(result.success).toBe(false);
  });

  it("rejects pickup order transitioning to SHIPPED", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "SHIPPED",
      currentStatus: "PROCESSING",
      shippingType: "PICKUP",
    });
    expect(result.success).toBe(false);
  });

  it("rejects delivery order transitioning to READY_FOR_PICKUP", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "READY_FOR_PICKUP",
      currentStatus: "PROCESSING",
      shippingType: "DELIVERY",
    });
    expect(result.success).toBe(false);
  });

  it("requires tracking number when marking as SHIPPED", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "SHIPPED",
      currentStatus: "PROCESSING",
      shippingType: "DELIVERY",
    });
    expect(result.success).toBe(false);
  });

  it("accepts SHIPPED with tracking number", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "SHIPPED",
      currentStatus: "PROCESSING",
      shippingType: "DELIVERY",
      trackingNumber: "1Z999AA10123456784",
    });
    expect(result.success).toBe(true);
  });

  it("allows cancellation from CONFIRMED", () => {
    const result = updateOrderStatusSchema.safeParse({
      status: "CANCELLED",
      currentStatus: "CONFIRMED",
      shippingType: "DELIVERY",
    });
    expect(result.success).toBe(true);
  });
});
