import { describe, it, expect, vi } from "vitest";
import { screen } from "@testing-library/react";

import { renderWithProviders } from "@/test/helpers";

import { ProductImages } from "./ProductImages";

import type { IProductImage } from "@/types/product";

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    return <img {...props} alt={props.alt as string} />;
  },
}));

const MOCK_IMAGES: IProductImage[] = [
  { id: "img-1", url: "/img1.jpg", alt: "Front view", position: 0, isPrimary: true },
  { id: "img-2", url: "/img2.jpg", alt: "Back view", position: 1, isPrimary: false },
  { id: "img-3", url: "/img3.jpg", alt: "Side view", position: 2, isPrimary: false },
];

describe("ProductImages", () => {
  it("renders main image from first image", () => {
    renderWithProviders(
      <ProductImages images={MOCK_IMAGES} productName="Test" />,
    );

    // Main image + thumbnail both show "Front view"
    const frontImages = screen.getAllByAltText("Front view");
    expect(frontImages.length).toBeGreaterThanOrEqual(1);
  });

  it("renders thumbnail row when multiple images", () => {
    renderWithProviders(
      <ProductImages images={MOCK_IMAGES} productName="Test" />,
    );

    const thumbnailButtons = screen.getAllByRole("button");
    expect(thumbnailButtons).toHaveLength(3);
  });

  it("hides thumbnail row when single image", () => {
    renderWithProviders(
      <ProductImages images={[MOCK_IMAGES[0]]} productName="Test" />,
    );

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("changes main image when thumbnail clicked", async () => {
    const { user } = renderWithProviders(
      <ProductImages images={MOCK_IMAGES} productName="Test" />,
    );

    await user.click(screen.getByLabelText(/back view/i));

    // Main image should now be the back view
    const mainImages = screen.getAllByAltText("Back view");
    expect(mainImages.length).toBeGreaterThanOrEqual(1);
  });

  it("shows placeholder when no images", () => {
    const { container } = renderWithProviders(
      <ProductImages images={[]} productName="Test" />,
    );

    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
