import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { CategoryShowcase } from "./CategoryShowcase";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    return <img {...props} alt={props.alt as string} />;
  },
}));

const MOCK_CATEGORIES = [
  { name: "Clothing", slug: "clothing", image: "/cat1.jpg", _count: { products: 5 } },
  { name: "Electronics", slug: "electronics", image: null, _count: { products: 3 } },
];

describe("CategoryShowcase", () => {
  it("renders category names", () => {
    renderWithProviders(<CategoryShowcase categories={MOCK_CATEGORIES} />);
    expect(screen.getByText("Clothing")).toBeInTheDocument();
    expect(screen.getByText("Electronics")).toBeInTheDocument();
  });

  it("renders product counts", () => {
    renderWithProviders(<CategoryShowcase categories={MOCK_CATEGORIES} />);
    expect(screen.getByText("5 products")).toBeInTheDocument();
    expect(screen.getByText("3 products")).toBeInTheDocument();
  });

  it("renders category links", () => {
    renderWithProviders(<CategoryShowcase categories={MOCK_CATEGORIES} />);
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/products?category=clothing");
  });
});
