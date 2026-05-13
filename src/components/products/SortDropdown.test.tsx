import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { SortDropdown } from "./SortDropdown";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(""),
}));

describe("SortDropdown", () => {
  it("renders sort options", () => {
    renderWithProviders(<SortDropdown />);
    const select = screen.getByRole("combobox");
    expect(select).toBeInTheDocument();
  });

  it("has newest as default", () => {
    renderWithProviders(<SortDropdown />);
    const select = screen.getByRole("combobox") as HTMLSelectElement;
    expect(select.value).toBe("newest");
  });

  it("renders all sort options", () => {
    renderWithProviders(<SortDropdown />);
    expect(screen.getByText("Newest")).toBeInTheDocument();
    expect(screen.getByText("Price: Low to High")).toBeInTheDocument();
    expect(screen.getByText("Price: High to Low")).toBeInTheDocument();
    expect(screen.getByText("Name: A-Z")).toBeInTheDocument();
  });
});
