import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { OrderCard } from "./OrderCard";

const MOCK_ORDER = {
  id: "order-1",
  orderNumber: "ORD-ABC12345",
  status: "CONFIRMED" as const,
  total: 5499,
  createdAt: new Date("2026-03-15"),
  _count: { items: 3 },
};

describe("OrderCard", () => {
  it("renders order number and status", () => {
    renderWithProviders(<OrderCard order={MOCK_ORDER} />);
    expect(screen.getByText("ORD-ABC12345")).toBeInTheDocument();
    expect(screen.getByText("CONFIRMED")).toBeInTheDocument();
  });

  it("renders total price", () => {
    renderWithProviders(<OrderCard order={MOCK_ORDER} />);
    expect(screen.getByText("AED 54.99")).toBeInTheDocument();
  });

  it("renders item count", () => {
    renderWithProviders(<OrderCard order={MOCK_ORDER} />);
    expect(screen.getByText("3 items")).toBeInTheDocument();
  });

  it("links to order detail", () => {
    renderWithProviders(<OrderCard order={MOCK_ORDER} />);
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/account/orders/order-1",
    );
  });
});
