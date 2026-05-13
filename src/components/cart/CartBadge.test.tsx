import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { CartBadge } from "./CartBadge";

vi.mock("@/hooks/use-cart", () => ({
  useCart: () => ({
    itemCount: 5,
    items: [],
    subtotal: 0,
    isLoading: false,
    addItem: vi.fn(),
    removeItem: vi.fn(),
    updateQuantity: vi.fn(),
    clearCart: vi.fn(),
  }),
}));

describe("CartBadge", () => {
  it("renders item count from cart context", () => {
    renderWithProviders(<CartBadge />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders as a span element", () => {
    const { container } = renderWithProviders(<CartBadge />);
    expect(container.querySelector("span")).toBeInTheDocument();
  });
});
