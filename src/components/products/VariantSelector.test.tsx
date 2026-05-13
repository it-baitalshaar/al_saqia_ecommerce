import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { VariantSelector } from "./VariantSelector";

import type { IVariant } from "@/types/product";

const MOCK_VARIANTS: IVariant[] = [
  { id: "v1", name: "Size", value: "S", price: 2500, stock: 10, sku: null },
  { id: "v2", name: "Size", value: "M", price: 2500, stock: 20, sku: null },
  { id: "v3", name: "Size", value: "L", price: 2500, stock: 0, sku: null },
  { id: "v4", name: "Color", value: "Black", price: 2500, stock: 15, sku: null },
  { id: "v5", name: "Color", value: "Navy", price: 2700, stock: 10, sku: null },
];

const BASE_PRICE = 2500;

describe("VariantSelector", () => {
  it("groups variants by name", () => {
    renderWithProviders(
      <VariantSelector variants={MOCK_VARIANTS} basePrice={BASE_PRICE} />,
    );

    expect(screen.getByText("Size")).toBeInTheDocument();
    expect(screen.getByText("Color")).toBeInTheDocument();
  });

  it("renders variant values as buttons", () => {
    renderWithProviders(
      <VariantSelector variants={MOCK_VARIANTS} basePrice={BASE_PRICE} />,
    );

    expect(screen.getByRole("button", { name: /^S$/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^M$/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Black/ })).toBeInTheDocument();
  });

  it("disables out-of-stock variants", () => {
    renderWithProviders(
      <VariantSelector variants={MOCK_VARIANTS} basePrice={BASE_PRICE} />,
    );

    // L has stock = 0 — match exact text "L" with sr-only suffix
    const lButton = screen.getByRole("button", { name: /^L/ });
    expect(lButton).toBeDisabled();
  });

  it("shows price diff for premium variants", () => {
    renderWithProviders(
      <VariantSelector variants={MOCK_VARIANTS} basePrice={BASE_PRICE} />,
    );

    // Navy is AED 27.00 vs base AED 25.00 = +AED 2.00
    expect(screen.getByText(/\+AED 2\.00/)).toBeInTheDocument();
  });

  it("selects variant on click", async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(
      <VariantSelector
        variants={MOCK_VARIANTS}
        basePrice={BASE_PRICE}
        onSelectionChange={onChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /^M$/ }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        Size: expect.objectContaining({ value: "M" }),
      }),
    );
  });

  it("deselects variant on second click", async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(
      <VariantSelector
        variants={MOCK_VARIANTS}
        basePrice={BASE_PRICE}
        onSelectionChange={onChange}
      />,
    );

    const mButton = screen.getByRole("button", { name: /^M$/ });
    await user.click(mButton);
    await user.click(mButton);

    // Last call should have Size deselected
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
    expect(lastCall.Size).toBeUndefined();
  });

  it("renders nothing when no variants", () => {
    const { container } = renderWithProviders(
      <VariantSelector variants={[]} basePrice={BASE_PRICE} />,
    );

    expect(container.innerHTML).toBe("");
  });

  it("does not show price diff when zero", () => {
    renderWithProviders(
      <VariantSelector variants={MOCK_VARIANTS} basePrice={BASE_PRICE} />,
    );

    // S, M have same price as base — no diff shown
    const sButton = screen.getByRole("button", { name: /^S$/ });
    expect(sButton.textContent).toBe("S");
  });
});
