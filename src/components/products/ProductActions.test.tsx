import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { ProductActions } from "./ProductActions";

import type { IVariant } from "@/types/product";

vi.mock("@/hooks/use-cart", () => ({
  useCart: () => ({
    addItem: vi.fn(),
    items: [],
    itemCount: 0,
    subtotal: 0,
    isLoading: false,
    removeItem: vi.fn(),
    updateQuantity: vi.fn(),
    clearCart: vi.fn(),
  }),
}));

const MOCK_PRODUCT = {
  id: "prod-1",
  name: "Test Product",
  slug: "test-product",
  price: 2500,
  image: null,
};

const MOCK_VARIANTS: IVariant[] = [
  { id: "v1", name: "Size", value: "S", price: 2500, stock: 10, sku: null },
  { id: "v2", name: "Size", value: "M", price: 2500, stock: 20, sku: null },
  { id: "v3", name: "Color", value: "Black", price: 2500, stock: 15, sku: null },
];

describe("ProductActions", () => {
  it("renders variant selector when variants exist", () => {
    renderWithProviders(
      <ProductActions
        product={MOCK_PRODUCT}
        variants={MOCK_VARIANTS}
        basePrice={2500}
      />,
    );
    expect(screen.getByText("Size")).toBeInTheDocument();
    expect(screen.getByText("Color")).toBeInTheDocument();
  });

  it("shows 'Select Options' when not all groups selected", () => {
    renderWithProviders(
      <ProductActions
        product={MOCK_PRODUCT}
        variants={MOCK_VARIANTS}
        basePrice={2500}
      />,
    );
    expect(screen.getByText("Select Options")).toBeInTheDocument();
  });

  it("shows 'Add to Cart' for product without variants", () => {
    renderWithProviders(
      <ProductActions
        product={MOCK_PRODUCT}
        variants={[]}
        basePrice={2500}
      />,
    );
    expect(screen.getByText("Add to Cart")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add to cart/i })).not.toBeDisabled();
  });

  it("enables button after selecting all variant groups", async () => {
    const { user } = renderWithProviders(
      <ProductActions
        product={MOCK_PRODUCT}
        variants={MOCK_VARIANTS}
        basePrice={2500}
      />,
    );

    // Select one from each group
    await user.click(screen.getByRole("button", { name: /^M$/ }));
    await user.click(screen.getByRole("button", { name: /Black/ }));

    expect(screen.getByText("Add to Cart")).toBeInTheDocument();
  });
});
