import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "@/test/mocks/prisma";

import { GET } from "./route";

const MOCK_PRODUCTS = [
  {
    id: "prod-1",
    name: "Test Product",
    slug: "test-product",
    price: 2999,
    category: { name: "Clothing", slug: "clothing" },
    images: [{ url: "/img.jpg", alt: "Test" }],
    _count: { variants: 3 },
  },
];

function createRequest(params: Record<string, string> = {}): Request {
  const url = new URL("http://localhost:3000/api/products");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return new Request(url);
}

describe("GET /api/products", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns products with pagination", async () => {
    prismaMock.product.findMany.mockResolvedValue(MOCK_PRODUCTS);
    prismaMock.product.count.mockResolvedValue(1);

    const response = await GET(createRequest());

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.products).toHaveLength(1);
    expect(data.products[0].name).toBe("Test Product");
    expect(data.pagination).toEqual({
      total: 1,
      totalPages: 1,
      currentPage: 1,
      limit: 12,
    });
  });

  it("filters by category", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await GET(createRequest({ category: "clothing" }));

    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          category: { slug: "clothing" },
        }),
      }),
    );
  });

  it("filters by search term", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    await GET(createRequest({ search: "shirt" }));

    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: expect.arrayContaining([
            expect.objectContaining({
              name: { contains: "shirt", mode: "insensitive" },
            }),
          ]),
        }),
      }),
    );
  });

  it("paginates correctly", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(25);

    const response = await GET(createRequest({ page: "2", limit: "10" }));

    const data = await response.json();
    expect(data.pagination).toEqual({
      total: 25,
      totalPages: 3,
      currentPage: 2,
      limit: 10,
    });
    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 10, take: 10 }),
    );
  });

  it("returns 400 for invalid page", async () => {
    const response = await GET(createRequest({ page: "0" }));

    expect(response.status).toBe(400);
  });

  it("returns empty array when no products match", async () => {
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.product.count.mockResolvedValue(0);

    const response = await GET(createRequest({ category: "nonexistent" }));

    const data = await response.json();
    expect(data.products).toEqual([]);
    expect(data.pagination.total).toBe(0);
  });

  it("maps product image correctly", async () => {
    prismaMock.product.findMany.mockResolvedValue(MOCK_PRODUCTS);
    prismaMock.product.count.mockResolvedValue(1);

    const response = await GET(createRequest());
    const data = await response.json();

    expect(data.products[0].image).toEqual({ url: "/img.jpg", alt: "Test" });
    expect(data.products[0].variantCount).toBe(3);
  });
});
