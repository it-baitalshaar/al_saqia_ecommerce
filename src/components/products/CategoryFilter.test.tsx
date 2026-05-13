import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { CategoryFilter } from "./CategoryFilter";

const MOCK_CATEGORIES = [
  { name: "Clothing", slug: "clothing" },
  { name: "Electronics", slug: "electronics" },
];

describe("CategoryFilter", () => {
  it("renders All pill and category pills", () => {
    renderWithProviders(
      <CategoryFilter categories={MOCK_CATEGORIES} />,
    );

    expect(screen.getByText("All")).toBeInTheDocument();
    expect(screen.getByText("Clothing")).toBeInTheDocument();
    expect(screen.getByText("Electronics")).toBeInTheDocument();
  });

  it("All pill links to /products", () => {
    renderWithProviders(
      <CategoryFilter categories={MOCK_CATEGORIES} />,
    );

    expect(screen.getByText("All").closest("a")).toHaveAttribute(
      "href",
      "/products",
    );
  });

  it("category pills link to correct URL", () => {
    renderWithProviders(
      <CategoryFilter categories={MOCK_CATEGORIES} />,
    );

    expect(screen.getByText("Clothing").closest("a")).toHaveAttribute(
      "href",
      "/products?category=clothing",
    );
  });

  it("renders only All pill when no categories", () => {
    renderWithProviders(<CategoryFilter categories={[]} />);

    expect(screen.getByText("All")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
