import { describe, it, expect } from "vitest";

import { addressWithDefaultSchema } from "./address";

const VALID_ADDRESS = {
  fullName: "John Doe",
  line1: "123 Main St",
  city: "Springfield",
  state: "IL",
  postalCode: "62701",
  country: "US",
};

describe("addressWithDefaultSchema", () => {
  it("accepts valid address with isDefault", () => {
    const result = addressWithDefaultSchema.safeParse({
      ...VALID_ADDRESS,
      isDefault: true,
    });
    expect(result.success).toBe(true);
  });

  it("defaults isDefault to false", () => {
    const result = addressWithDefaultSchema.safeParse(VALID_ADDRESS);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isDefault).toBe(false);
    }
  });

  it("rejects missing required fields", () => {
    const result = addressWithDefaultSchema.safeParse({ fullName: "" });
    expect(result.success).toBe(false);
  });
});
