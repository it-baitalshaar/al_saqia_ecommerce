import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { OrderSummary } from "./OrderSummary";

import type { ICartItem } from "@/types/cart";

const MOCK_ITEMS: ICartItem[] = [
  {
    id: "item-1",
    productId: "p-1",
    variantId: null,
    quantity: 2,
    product: { name: "Widget", slug: "widget", price: 1500, image: null },
    variant: null,
  },
];

describe("OrderSummary", () => {
  it("shows item names and prices", () => {
    renderWithProviders(
      <OrderSummary
        items={MOCK_ITEMS}
        subtotal={3000}
        shippingCost={500}
        tax={0}
        total={3500}
      />,
    );

    expect(screen.getByText(/Widget/)).toBeInTheDocument();
    // AED 30.00 appears for both item line and subtotal
    expect(screen.getAllByText("AED 30.00").length).toBeGreaterThanOrEqual(1);
  });

  it("shows 'Select shipping' when shippingCost is null", () => {
    renderWithProviders(
      <OrderSummary
        items={MOCK_ITEMS}
        subtotal={3000}
        shippingCost={null}
        tax={0}
        total={3000}
      />,
    );

    expect(screen.getByText("Select shipping")).toBeInTheDocument();
  });

  it("shows 'Free' when shipping is 0", () => {
    renderWithProviders(
      <OrderSummary
        items={MOCK_ITEMS}
        subtotal={3000}
        shippingCost={0}
        tax={0}
        total={3000}
      />,
    );

    expect(screen.getByText("Free")).toBeInTheDocument();
  });

  it("shows tax when greater than 0", () => {
    renderWithProviders(
      <OrderSummary
        items={MOCK_ITEMS}
        subtotal={3000}
        shippingCost={0}
        tax={300}
        total={3300}
      />,
    );

    expect(screen.getByText("Tax")).toBeInTheDocument();
    expect(screen.getByText("AED 3.00")).toBeInTheDocument();
  });
});
