import { describe, it, expect } from "vitest";

import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  productVariantSchema,
} from "./product";

const VALID_CUID = "clx123abc456def789ghi";

describe("productVariantSchema", () => {
  it("accepts valid variant", () => {
    const result = productVariantSchema.safeParse({
      name: "Size",
      value: "M",
      price: 2500,
      stock: 10,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = productVariantSchema.safeParse({
      name: "",
      value: "M",
      price: 2500,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative price", () => {
    const result = productVariantSchema.safeParse({
      name: "Size",
      value: "M",
      price: -100,
    });
    expect(result.success).toBe(false);
  });

  it("defaults stock to 0", () => {
    const result = productVariantSchema.safeParse({
      name: "Size",
      value: "M",
      price: 2500,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.stock).toBe(0);
    }
  });
});

describe("createProductSchema", () => {
  const validProduct = {
    name: "Test Product",
    description: "A test product description",
    price: 2999,
    categoryId: VALID_CUID,
  };

  it("accepts valid product with defaults", () => {
    const result = createProductSchema.safeParse(validProduct);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isActive).toBe(true);
      expect(result.data.variants).toEqual([]);
      expect(result.data.images).toEqual([]);
    }
  });

  it("accepts product with variants and images", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      variants: [{ name: "Size", value: "M", price: 2999, stock: 5 }],
      images: [{ url: "https://example.com/img.jpg" }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing name", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      name: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid categoryId", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      categoryId: "not-a-cuid",
    });
    expect(result.success).toBe(false);
  });

  it("accepts price of 0 (free product)", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      price: 0,
    });
    expect(result.success).toBe(true);
  });

  it("rejects negative price", () => {
    const result = createProductSchema.safeParse({
      ...validProduct,
      price: -1,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateProductSchema", () => {
  it("accepts partial updates", () => {
    const result = updateProductSchema.safeParse({ name: "Updated Name" });
    expect(result.success).toBe(true);
  });

  it("accepts empty object", () => {
    const result = updateProductSchema.safeParse({});
    expect(result.success).toBe(true);
  });
});

describe("productQuerySchema", () => {
  it("applies defaults when no params provided", () => {
    const result = productQuerySchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(12);
    }
  });

  it("coerces string page to number", () => {
    const result = productQuerySchema.safeParse({ page: "3" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(3);
    }
  });

  it("rejects page less than 1", () => {
    const result = productQuerySchema.safeParse({ page: "0" });
    expect(result.success).toBe(false);
  });

  it("rejects limit greater than 100", () => {
    const result = productQuerySchema.safeParse({ limit: "101" });
    expect(result.success).toBe(false);
  });

  it("accepts category and search params", () => {
    const result = productQuerySchema.safeParse({
      category: "clothing",
      search: "shirt",
    });
    expect(result.success).toBe(true);
  });
});
