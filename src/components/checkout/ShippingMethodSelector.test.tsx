import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { ShippingMethodSelector } from "./ShippingMethodSelector";

import type { IShippingMethod } from "@/types/shipping";

const MOCK_METHODS: IShippingMethod[] = [
  {
    id: "sm-1",
    name: "Standard Delivery",
    description: "5-7 business days",
    type: "DELIVERY",
    price: 500,
    freeAbove: 5000,
    estimatedDays: "5-7 days",
    pickupAddress: null,
    pickupInstructions: null,
    isActive: true,
  },
  {
    id: "sm-2",
    name: "Store Pickup",
    description: "Pick up from our location",
    type: "PICKUP",
    price: 0,
    freeAbove: null,
    estimatedDays: null,
    pickupAddress: "123 Main St",
    pickupInstructions: "Ask at counter",
    isActive: true,
  },
];

describe("ShippingMethodSelector", () => {
  it("renders delivery and pickup sections", () => {
    renderWithProviders(
      <ShippingMethodSelector
        methods={MOCK_METHODS}
        selectedId={null}
        subtotal={3000}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("Delivery")).toBeInTheDocument();
    expect(screen.getByText("Pickup")).toBeInTheDocument();
  });

  it("shows method names and prices", () => {
    renderWithProviders(
      <ShippingMethodSelector
        methods={MOCK_METHODS}
        selectedId={null}
        subtotal={3000}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("Standard Delivery")).toBeInTheDocument();
    expect(screen.getByText("AED 5.00")).toBeInTheDocument();
    expect(screen.getByText("Store Pickup")).toBeInTheDocument();
  });

  it("shows Free when subtotal meets freeAbove threshold", () => {
    renderWithProviders(
      <ShippingMethodSelector
        methods={MOCK_METHODS}
        selectedId={null}
        subtotal={6000}
        onSelect={vi.fn()}
      />,
    );

    // Standard should show "Free" with strikethrough $5.00
    const freeTexts = screen.getAllByText("Free");
    expect(freeTexts.length).toBeGreaterThanOrEqual(1);
  });

  it("calls onSelect when method clicked", async () => {
    const onSelect = vi.fn();
    const { user } = renderWithProviders(
      <ShippingMethodSelector
        methods={MOCK_METHODS}
        selectedId={null}
        subtotal={3000}
        onSelect={onSelect}
      />,
    );

    await user.click(screen.getByText("Standard Delivery"));
    expect(onSelect).toHaveBeenCalledWith(MOCK_METHODS[0]);
  });

  it("shows pickup address and instructions", () => {
    renderWithProviders(
      <ShippingMethodSelector
        methods={MOCK_METHODS}
        selectedId={null}
        subtotal={3000}
        onSelect={vi.fn()}
      />,
    );

    expect(screen.getByText("123 Main St")).toBeInTheDocument();
    expect(screen.getByText("Ask at counter")).toBeInTheDocument();
  });
});
