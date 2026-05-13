import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { prismaMock } from "@/test/mocks/prisma";
import { CategoryNav } from "./CategoryNav";

describe("CategoryNav", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders category links when categories exist", async () => {
    prismaMock.category.findMany.mockResolvedValueOnce([
      { name: "Books", slug: "books" },
    ]);

    const element = await CategoryNav();
    render(element);

    expect(prismaMock.category.findMany).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /All Products/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Books/i })).toBeInTheDocument();
  });

  it("renders without throwing if the local database connection is refused", async () => {
    const error = new Error("Connection refused") as Error & { code?: string };
    error.code = "ECONNREFUSED";
    prismaMock.category.findMany.mockRejectedValueOnce(error);

    const element = await CategoryNav();
    render(element);

    expect(prismaMock.category.findMany).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /All Products/i })).toBeInTheDocument();
  });
});
