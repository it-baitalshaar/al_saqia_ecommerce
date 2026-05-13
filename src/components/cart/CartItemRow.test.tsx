import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { CartItemRow } from "./CartItemRow";

import type { ICartItem } from "@/types/cart";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    return <img {...props} alt={props.alt as string} />;
  },
}));

const MOCK_ITEM: ICartItem = {
  id: "item-1",
  productId: "prod-1",
  variantId: "var-1",
  quantity: 2,
  product: {
    name: "Test Product",
    slug: "test-product",
    price: 2500,
    image: "/img.jpg",
  },
  variant: { name: "Color", value: "Black", price: 2700 },
};

describe("CartItemRow", () => {
  const mockUpdateQuantity = vi.fn();
  const mockRemove = vi.fn();

  beforeEach(() => vi.clearAllMocks());

  it("renders product name and variant", () => {
    renderWithProviders(
      <CartItemRow
        item={MOCK_ITEM}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );
    expect(screen.getByText("Test Product")).toBeInTheDocument();
    expect(screen.getByText("Color: Black")).toBeInTheDocument();
  });

  it("shows correct unit price and line total", () => {
    renderWithProviders(
      <CartItemRow
        item={MOCK_ITEM}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );
    // Variant price AED 27.00, quantity 2 → line total AED 54.00
    expect(screen.getByText("AED 27.00")).toBeInTheDocument();
    expect(screen.getByText("AED 54.00")).toBeInTheDocument();
  });

  it("shows quantity", () => {
    renderWithProviders(
      <CartItemRow
        item={MOCK_ITEM}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("calls onUpdateQuantity when plus clicked", async () => {
    mockUpdateQuantity.mockResolvedValue(undefined);
    const { user } = renderWithProviders(
      <CartItemRow
        item={MOCK_ITEM}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );

    await user.click(screen.getByLabelText("Increase quantity"));

    await waitFor(() => {
      expect(mockUpdateQuantity).toHaveBeenCalledWith("item-1", 3);
    });
  });

  it("calls onUpdateQuantity when minus clicked", async () => {
    mockUpdateQuantity.mockResolvedValue(undefined);
    const { user } = renderWithProviders(
      <CartItemRow
        item={MOCK_ITEM}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );

    await user.click(screen.getByLabelText("Decrease quantity"));

    await waitFor(() => {
      expect(mockUpdateQuantity).toHaveBeenCalledWith("item-1", 1);
    });
  });

  it("disables minus at quantity 1", () => {
    const singleItem = { ...MOCK_ITEM, quantity: 1 };
    renderWithProviders(
      <CartItemRow
        item={singleItem}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );
    expect(screen.getByLabelText("Decrease quantity")).toBeDisabled();
  });

  it("calls onRemove when trash clicked", async () => {
    mockRemove.mockResolvedValue(undefined);
    const { user } = renderWithProviders(
      <CartItemRow
        item={MOCK_ITEM}
        onUpdateQuantity={mockUpdateQuantity}
        onRemove={mockRemove}
      />,
    );

    await user.click(screen.getByLabelText("Remove item"));

    await waitFor(() => {
      expect(mockRemove).toHaveBeenCalledWith("item-1");
    });
  });
});
