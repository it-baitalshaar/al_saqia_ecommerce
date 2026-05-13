import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { ProductCarousel } from "./ProductCarousel";

import type { IProductCard } from "@/types/product";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    return <img {...props} alt={props.alt as string} />;
  },
}));

const MOCK_PRODUCTS: IProductCard[] = [
  { id: "1", name: "Product A", slug: "a", price: 1000, category: { name: "Cat", slug: "cat" }, image: null },
  { id: "2", name: "Product B", slug: "b", price: 2000, category: { name: "Cat", slug: "cat" }, image: null },
];

describe("ProductCarousel", () => {
  it("renders title", () => {
    renderWithProviders(<ProductCarousel title="Test Title" products={MOCK_PRODUCTS} />);
    expect(screen.getByText("Test Title")).toBeInTheDocument();
  });

  it("renders products", () => {
    renderWithProviders(<ProductCarousel title="Test" products={MOCK_PRODUCTS} />);
    expect(screen.getByText("Product A")).toBeInTheDocument();
    expect(screen.getByText("Product B")).toBeInTheDocument();
  });

  it("renders nothing when no products", () => {
    const { container } = renderWithProviders(<ProductCarousel title="Test" products={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
