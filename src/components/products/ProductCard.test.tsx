import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { ProductCard } from "./ProductCard";

import type { IProductCard } from "@/types/product";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt as string} />;
  },
}));

const MOCK_PRODUCT: IProductCard = {
  id: "prod-1",
  name: "Test Product",
  slug: "test-product",
  price: 2999,
  category: { name: "Clothing", slug: "clothing" },
  image: { url: "https://picsum.photos/seed/test/800/800", alt: "Test image" },
};

describe("ProductCard", () => {
  it("renders product name", () => {
    renderWithProviders(<ProductCard product={MOCK_PRODUCT} />);

    expect(screen.getByText("Test Product")).toBeInTheDocument();
  });

  it("renders formatted price", () => {
    renderWithProviders(<ProductCard product={MOCK_PRODUCT} />);

    expect(screen.getByText("AED 29.99")).toBeInTheDocument();
  });

  it("renders category badge", () => {
    renderWithProviders(<ProductCard product={MOCK_PRODUCT} />);

    expect(screen.getByText("Clothing")).toBeInTheDocument();
  });

  it("links to product detail page", () => {
    renderWithProviders(<ProductCard product={MOCK_PRODUCT} />);

    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/products/test-product",
    );
  });

  it("renders image when available", () => {
    renderWithProviders(<ProductCard product={MOCK_PRODUCT} />);

    const img = screen.getByAltText("Test image");
    expect(img).toBeInTheDocument();
  });

  it("renders placeholder when no image", () => {
    const noImageProduct = { ...MOCK_PRODUCT, image: null };
    renderWithProviders(<ProductCard product={noImageProduct} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
