import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { HeroBanner } from "./HeroBanner";

describe("HeroBanner", () => {
  it("renders the heading", () => {
    renderWithProviders(<HeroBanner />);
    expect(screen.getByText(/Discover/)).toBeInTheDocument();
    expect(screen.getByText(/Premium/)).toBeInTheDocument();
  });

  it("renders Shop Now CTA", () => {
    renderWithProviders(<HeroBanner />);
    expect(screen.getByText("Shop Now")).toBeInTheDocument();
  });

  it("renders new arrivals badge", () => {
    renderWithProviders(<HeroBanner />);
    expect(screen.getByText(/New arrivals/)).toBeInTheDocument();
  });
});
