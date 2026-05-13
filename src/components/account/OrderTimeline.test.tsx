import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { OrderTimeline } from "./OrderTimeline";

describe("OrderTimeline", () => {
  it("shows delivery steps for delivery order", () => {
    renderWithProviders(
      <OrderTimeline status="PROCESSING" shippingType="DELIVERY" />,
    );
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Processing")).toBeInTheDocument();
    expect(screen.getByText("Shipped")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();
  });

  it("shows pickup steps for pickup order", () => {
    renderWithProviders(
      <OrderTimeline status="PROCESSING" shippingType="PICKUP" />,
    );
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Processing")).toBeInTheDocument();
    expect(screen.getByText("Ready for Pickup")).toBeInTheDocument();
    expect(screen.getByText("Picked Up")).toBeInTheDocument();
  });

  it("shows cancelled message for cancelled orders", () => {
    renderWithProviders(
      <OrderTimeline status="CANCELLED" shippingType="DELIVERY" />,
    );
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
  });

  it("shows refunded message for refunded orders", () => {
    renderWithProviders(
      <OrderTimeline status="REFUNDED" shippingType="DELIVERY" />,
    );
    expect(screen.getByText(/refunded/i)).toBeInTheDocument();
  });
});
