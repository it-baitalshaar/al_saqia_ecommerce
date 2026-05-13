import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { AddressForm } from "./AddressForm";

describe("AddressForm", () => {
  it("renders all address fields", () => {
    renderWithProviders(<AddressForm onAddressChange={vi.fn()} />);

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/address line 1/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/address line 2/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/state/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/postal code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/country/i)).toBeInTheDocument();
  });

  it("renders with default values", () => {
    renderWithProviders(
      <AddressForm
        onAddressChange={vi.fn()}
        defaultValues={{ fullName: "John Doe", city: "Springfield" }}
      />,
    );

    expect(screen.getByLabelText(/full name/i)).toHaveValue("John Doe");
    expect(screen.getByLabelText(/city/i)).toHaveValue("Springfield");
  });

  it("has correct input placeholders", () => {
    renderWithProviders(<AddressForm onAddressChange={vi.fn()} />);

    expect(screen.getByPlaceholderText("John Doe")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("123 Main St")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Springfield")).toBeInTheDocument();
  });
});
