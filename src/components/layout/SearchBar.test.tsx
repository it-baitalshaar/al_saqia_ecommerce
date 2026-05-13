import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { SearchBar } from "./SearchBar";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

describe("SearchBar", () => {
  it("renders search input with placeholder", () => {
    renderWithProviders(<SearchBar />);
    expect(screen.getByPlaceholderText("Search products...")).toBeInTheDocument();
  });

  it("renders with default value", () => {
    renderWithProviders(<SearchBar defaultValue="shoes" />);
    expect(screen.getByDisplayValue("shoes")).toBeInTheDocument();
  });

  it("navigates to /products?search= on submit", async () => {
    const { user } = renderWithProviders(<SearchBar />);

    const input = screen.getByPlaceholderText("Search products...");
    await user.type(input, "headphones");
    await user.keyboard("{Enter}");

    expect(mockPush).toHaveBeenCalledWith("/products?search=headphones");
  });

  it("navigates to /products on empty submit", async () => {
    const { user } = renderWithProviders(<SearchBar />);

    const input = screen.getByPlaceholderText("Search products...");
    await user.click(input);
    await user.keyboard("{Enter}");

    expect(mockPush).toHaveBeenCalledWith("/products");
  });
});
