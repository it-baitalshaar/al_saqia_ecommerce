import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { CartSummary } from "./CartSummary";

describe("CartSummary", () => {
  it("shows item count", () => {
    renderWithProviders(<CartSummary itemCount={3} subtotal={7500} />);
    expect(screen.getByText("3 items")).toBeInTheDocument();
  });

  it("uses singular for 1 item", () => {
    renderWithProviders(<CartSummary itemCount={1} subtotal={2500} />);
    expect(screen.getByText("1 item")).toBeInTheDocument();
  });

  it("shows formatted subtotal", () => {
    renderWithProviders(<CartSummary itemCount={2} subtotal={5999} />);
    expect(screen.getAllByText("AED 59.99")).toHaveLength(2);
  });

  it("has checkout and continue shopping links", () => {
    renderWithProviders(<CartSummary itemCount={1} subtotal={2500} />);

    const checkout = screen.getByText("Proceed to Checkout").closest("a");
    expect(checkout).toHaveAttribute("href", "/checkout");

    const continueShopping = screen.getByText("Continue Shopping").closest("a");
    expect(continueShopping).toHaveAttribute("href", "/products");
  });
});
