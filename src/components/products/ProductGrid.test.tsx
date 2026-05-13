import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { ProductGrid } from "./ProductGrid";

import type { IProductCard } from "@/types/product";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    return <img {...props} alt={props.alt as string} />;
  },
}));

const MOCK_PRODUCTS: IProductCard[] = [
  {
    id: "prod-1",
    name: "Product One",
    slug: "product-one",
    price: 1000,
    category: { name: "Cat", slug: "cat" },
    image: null,
  },
  {
    id: "prod-2",
    name: "Product Two",
    slug: "product-two",
    price: 2000,
    category: { name: "Cat", slug: "cat" },
    image: null,
  },
];

describe("ProductGrid", () => {
  it("renders all products", () => {
    renderWithProviders(<ProductGrid products={MOCK_PRODUCTS} />);

    expect(screen.getByText("Product One")).toBeInTheDocument();
    expect(screen.getByText("Product Two")).toBeInTheDocument();
  });

  it("shows empty state when no products", () => {
    renderWithProviders(<ProductGrid products={[]} />);

    expect(screen.getByText("No products found")).toBeInTheDocument();
  });

  it("renders correct number of links", () => {
    renderWithProviders(<ProductGrid products={MOCK_PRODUCTS} />);

    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
});
