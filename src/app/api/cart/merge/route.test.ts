import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { POST } from "./route";

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

const VALID_CUID = "clx123abc456def789ghi";

function createRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/cart/merge", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/cart/merge", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await POST(
      createRequest({ items: [{ productId: VALID_CUID }] }),
    );
    expect(response.status).toBe(401);
  });

  it("returns merged 0 for empty items", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    const response = await POST(createRequest({ items: [] }));
    const data = await response.json();
    expect(data.merged).toBe(0);
  });

  it("skips items with non-existent products", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cart.upsert.mockResolvedValue({ id: "cart-1" });
    prismaMock.product.findUnique.mockResolvedValue(null);

    const response = await POST(
      createRequest({ items: [{ productId: VALID_CUID, quantity: 1 }] }),
    );
    const data = await response.json();

    expect(data.merged).toBe(0);
  });

  it("creates new cart items for valid products", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cart.upsert.mockResolvedValue({ id: "cart-1" });
    prismaMock.product.findUnique.mockResolvedValue({ id: VALID_CUID });
    prismaMock.cartItem.findFirst.mockResolvedValue(null);
    prismaMock.cartItem.create.mockResolvedValue({});

    const response = await POST(
      createRequest({ items: [{ productId: VALID_CUID, quantity: 2 }] }),
    );
    const data = await response.json();

    expect(data.merged).toBe(1);
    expect(prismaMock.cartItem.create).toHaveBeenCalled();
  });

  it("uses higher quantity on conflict", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cart.upsert.mockResolvedValue({ id: "cart-1" });
    prismaMock.product.findUnique.mockResolvedValue({ id: VALID_CUID });
    prismaMock.cartItem.findFirst.mockResolvedValue({
      id: "existing-1",
      quantity: 5,
    });
    prismaMock.cartItem.update.mockResolvedValue({});

    const response = await POST(
      createRequest({ items: [{ productId: VALID_CUID, quantity: 3 }] }),
    );
    const data = await response.json();

    expect(data.merged).toBe(1);
    expect(prismaMock.cartItem.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { quantity: 5 },
      }),
    );
  });
});
