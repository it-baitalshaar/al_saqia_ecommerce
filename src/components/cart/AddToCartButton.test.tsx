import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { AddToCartButton } from "./AddToCartButton";

import type { IAddToCartProduct } from "@/types/cart";

const mockAddItem = vi.fn();

vi.mock("@/hooks/use-cart", () => ({
  useCart: () => ({
    addItem: mockAddItem,
    items: [],
    itemCount: 0,
    subtotal: 0,
    isLoading: false,
    removeItem: vi.fn(),
    updateQuantity: vi.fn(),
    clearCart: vi.fn(),
  }),
}));

const MOCK_PRODUCT: IAddToCartProduct = {
  id: "prod-1",
  name: "Test Product",
  slug: "test-product",
  price: 2500,
  image: null,
};

const MOCK_VARIANT = {
  id: "var-1",
  name: "Color",
  value: "Black",
  price: 2500,
  stock: 10,
  sku: null,
};

describe("AddToCartButton", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders 'Add to Cart' for product without variants", () => {
    renderWithProviders(
      <AddToCartButton
        product={MOCK_PRODUCT}
        selectedVariant={null}
        hasVariants={false}
        allGroupsSelected={true}
      />,
    );
    expect(screen.getByText("Add to Cart")).toBeInTheDocument();
  });

  it("renders 'Select Options' when variants not selected", () => {
    renderWithProviders(
      <AddToCartButton
        product={MOCK_PRODUCT}
        selectedVariant={null}
        hasVariants={true}
        allGroupsSelected={false}
      />,
    );
    expect(screen.getByText("Select Options")).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("renders 'Out of Stock' for zero-stock variant", () => {
    const outOfStock = { ...MOCK_VARIANT, stock: 0 };
    renderWithProviders(
      <AddToCartButton
        product={MOCK_PRODUCT}
        selectedVariant={outOfStock}
        hasVariants={true}
        allGroupsSelected={true}
      />,
    );
    expect(screen.getByText("Out of Stock")).toBeInTheDocument();
  });

  it("calls addItem on click", async () => {
    mockAddItem.mockResolvedValue(undefined);
    const { user } = renderWithProviders(
      <AddToCartButton
        product={MOCK_PRODUCT}
        selectedVariant={MOCK_VARIANT}
        hasVariants={true}
        allGroupsSelected={true}
      />,
    );

    await user.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(mockAddItem).toHaveBeenCalledWith(MOCK_PRODUCT, MOCK_VARIANT, 1);
    });
  });

  it("enabled for product without variants", () => {
    renderWithProviders(
      <AddToCartButton
        product={MOCK_PRODUCT}
        selectedVariant={null}
        hasVariants={false}
        allGroupsSelected={true}
      />,
    );
    expect(screen.getByRole("button")).not.toBeDisabled();
  });
});
