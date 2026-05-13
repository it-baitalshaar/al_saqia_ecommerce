import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";

import { useCart } from "./use-cart";

describe("useCart", () => {
  it("throws error when used outside CartProvider", () => {
    expect(() => {
      renderHook(() => useCart());
    }).toThrow("useCart must be used within a CartProvider");
  });
});
