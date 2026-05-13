import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { GET, POST } from "./route";

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

const VALID_CUID = "clx123abc456def789ghi";

function createRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/cart", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("returns empty cart when user has no cart", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cart.findUnique.mockResolvedValue(null);

    const response = await GET();
    const data = await response.json();

    expect(data).toEqual({ items: [], itemCount: 0, subtotal: 0 });
  });

  it("returns cart with items mapped correctly", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cart.findUnique.mockResolvedValue({
      id: "cart-1",
      items: [
        {
          id: "item-1",
          productId: "prod-1",
          variantId: null,
          quantity: 2,
          product: {
            name: "Test Product",
            slug: "test-product",
            price: 2500,
            images: [{ url: "/img.jpg" }],
          },
          variant: null,
        },
      ],
    });

    const response = await GET();
    const data = await response.json();

    expect(data.items).toHaveLength(1);
    expect(data.items[0].product.name).toBe("Test Product");
    expect(data.itemCount).toBe(2);
    expect(data.subtotal).toBe(5000);
  });
});

describe("POST /api/cart", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await POST(createRequest({ productId: VALID_CUID }));
    expect(response.status).toBe(401);
  });

  it("returns 400 for invalid input", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    const response = await POST(createRequest({ productId: "bad" }));
    expect(response.status).toBe(400);
  });

  it("returns 404 for non-existent product", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.product.findUnique.mockResolvedValue(null);

    const response = await POST(createRequest({ productId: VALID_CUID }));
    expect(response.status).toBe(404);
  });

  it("creates new cart item successfully", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.product.findUnique.mockResolvedValue({ id: VALID_CUID });
    prismaMock.cart.upsert.mockResolvedValue({ id: "cart-1" });
    prismaMock.cartItem.findFirst.mockResolvedValue(null);
    prismaMock.cartItem.create.mockResolvedValue({});
    prismaMock.cart.findUnique.mockResolvedValue({ id: "cart-1", items: [] });

    const response = await POST(createRequest({ productId: VALID_CUID }));
    expect(response.status).toBe(201);
    expect(prismaMock.cartItem.create).toHaveBeenCalled();
  });

  it("increments quantity for existing item", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.product.findUnique.mockResolvedValue({ id: VALID_CUID });
    prismaMock.cart.upsert.mockResolvedValue({ id: "cart-1" });
    prismaMock.cartItem.findFirst.mockResolvedValue({
      id: "item-1",
      quantity: 2,
    });
    prismaMock.cartItem.update.mockResolvedValue({});
    prismaMock.cart.findUnique.mockResolvedValue({ id: "cart-1", items: [] });

    const response = await POST(
      createRequest({ productId: VALID_CUID, quantity: 3 }),
    );

    expect(response.status).toBe(201);
    expect(prismaMock.cartItem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { quantity: 5 },
      }),
    );
  });
});
