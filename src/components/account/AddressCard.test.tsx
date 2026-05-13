import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { AddressCard } from "./AddressCard";

const MOCK_ADDRESS = {
  id: "addr-1",
  fullName: "John Doe",
  line1: "123 Main St",
  line2: "Apt 4",
  city: "Springfield",
  state: "IL",
  postalCode: "62701",
  country: "US",
  isDefault: false,
};

describe("AddressCard", () => {
  it("renders address details", () => {
    renderWithProviders(
      <AddressCard address={MOCK_ADDRESS} onEdit={vi.fn()} onDelete={vi.fn()} onSetDefault={vi.fn()} />,
    );
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText(/123 Main St/)).toBeInTheDocument();
    expect(screen.getByText(/Springfield/)).toBeInTheDocument();
  });

  it("shows default badge when isDefault", () => {
    renderWithProviders(
      <AddressCard address={{ ...MOCK_ADDRESS, isDefault: true }} onEdit={vi.fn()} onDelete={vi.fn()} onSetDefault={vi.fn()} />,
    );
    expect(screen.getByText("Default")).toBeInTheDocument();
  });

  it("hides set-default button when already default", () => {
    renderWithProviders(
      <AddressCard address={{ ...MOCK_ADDRESS, isDefault: true }} onEdit={vi.fn()} onDelete={vi.fn()} onSetDefault={vi.fn()} />,
    );
    expect(screen.queryByLabelText("Set as default")).not.toBeInTheDocument();
  });

  it("calls onDelete when delete clicked", async () => {
    const onDelete = vi.fn();
    const { user } = renderWithProviders(
      <AddressCard address={MOCK_ADDRESS} onEdit={vi.fn()} onDelete={onDelete} onSetDefault={vi.fn()} />,
    );
    await user.click(screen.getByLabelText("Delete address"));
    expect(onDelete).toHaveBeenCalledWith("addr-1");
  });
});
