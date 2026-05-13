import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { TrustBadges } from "./TrustBadges";

describe("TrustBadges", () => {
  it("renders all three badges", () => {
    renderWithProviders(<TrustBadges />);
    expect(screen.getByText("Free Delivery")).toBeInTheDocument();
    expect(screen.getByText("Secure Payment")).toBeInTheDocument();
    expect(screen.getByText("Easy Returns")).toBeInTheDocument();
  });

  it("renders badge descriptions", () => {
    renderWithProviders(<TrustBadges />);
    expect(screen.getByText(/orders over AED/)).toBeInTheDocument();
    expect(screen.getByText(/protected checkout/)).toBeInTheDocument();
    expect(screen.getByText(/30-day/)).toBeInTheDocument();
  });
});
