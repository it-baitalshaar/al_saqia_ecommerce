import { describe, it, expect } from "vitest";

import { addressSchema, checkoutSchema } from "./checkout";

const VALID_CUID = "clx123abc456def789ghi";

const VALID_ADDRESS = {
  fullName: "John Doe",
  line1: "123 Main St",
  city: "Springfield",
  state: "IL",
  postalCode: "62701",
  country: "US",
};

describe("addressSchema", () => {
  it("accepts valid address", () => {
    const result = addressSchema.safeParse(VALID_ADDRESS);
    expect(result.success).toBe(true);
  });

  it("accepts address with line2", () => {
    const result = addressSchema.safeParse({ ...VALID_ADDRESS, line2: "Apt 4" });
    expect(result.success).toBe(true);
  });

  it("rejects missing fullName", () => {
    const result = addressSchema.safeParse({ ...VALID_ADDRESS, fullName: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing city", () => {
    const result = addressSchema.safeParse({ ...VALID_ADDRESS, city: "" });
    expect(result.success).toBe(false);
  });

  it("accepts empty postalCode (optional for UAE)", () => {
    const result = addressSchema.safeParse({ ...VALID_ADDRESS, postalCode: "" });
    expect(result.success).toBe(true);
  });
});

describe("checkoutSchema", () => {
  it("accepts valid checkout with address", () => {
    const result = checkoutSchema.safeParse({
      shippingMethodId: VALID_CUID,
      address: VALID_ADDRESS,
    });
    expect(result.success).toBe(true);
  });

  it("accepts checkout without address (pickup)", () => {
    const result = checkoutSchema.safeParse({
      shippingMethodId: VALID_CUID,
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid shippingMethodId", () => {
    const result = checkoutSchema.safeParse({
      shippingMethodId: "bad",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid address fields", () => {
    const result = checkoutSchema.safeParse({
      shippingMethodId: VALID_CUID,
      address: { fullName: "" },
    });
    expect(result.success).toBe(false);
  });
});
