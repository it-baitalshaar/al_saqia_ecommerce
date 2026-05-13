import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { PATCH, DELETE } from "./route";

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

function createPatchRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/cart/item-1", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function createDeleteRequest(): Request {
  return new Request("http://localhost:3000/api/cart/item-1", {
    method: "DELETE",
  });
}

const makeParams = (itemId: string) => Promise.resolve({ itemId });

describe("PATCH /api/cart/[itemId]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await PATCH(createPatchRequest({ quantity: 2 }), {
      params: makeParams("item-1"),
    });
    expect(response.status).toBe(401);
  });

  it("returns 400 for invalid quantity", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    const response = await PATCH(createPatchRequest({ quantity: 0 }), {
      params: makeParams("item-1"),
    });
    expect(response.status).toBe(400);
  });

  it("returns 404 when item not found", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cartItem.findUnique.mockResolvedValue(null);

    const response = await PATCH(createPatchRequest({ quantity: 2 }), {
      params: makeParams("item-1"),
    });
    expect(response.status).toBe(404);
  });

  it("returns 404 when item belongs to different user", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cartItem.findUnique.mockResolvedValue({
      id: "item-1",
      cart: { userId: "other-user" },
    });

    const response = await PATCH(createPatchRequest({ quantity: 2 }), {
      params: makeParams("item-1"),
    });
    expect(response.status).toBe(404);
  });

  it("updates quantity successfully", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cartItem.findUnique.mockResolvedValue({
      id: "item-1",
      cart: { userId: "user-1" },
    });
    prismaMock.cartItem.update.mockResolvedValue({});

    const response = await PATCH(createPatchRequest({ quantity: 5 }), {
      params: makeParams("item-1"),
    });

    expect(response.status).toBe(200);
    expect(prismaMock.cartItem.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { quantity: 5 } }),
    );
  });
});

describe("DELETE /api/cart/[itemId]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 401 when not authenticated", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);
    const response = await DELETE(createDeleteRequest(), {
      params: makeParams("item-1"),
    });
    expect(response.status).toBe(401);
  });

  it("returns 404 when item not owned", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cartItem.findUnique.mockResolvedValue(null);

    const response = await DELETE(createDeleteRequest(), {
      params: makeParams("item-1"),
    });
    expect(response.status).toBe(404);
  });

  it("deletes item successfully", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.cartItem.findUnique.mockResolvedValue({
      id: "item-1",
      cart: { userId: "user-1" },
    });
    prismaMock.cartItem.delete.mockResolvedValue({});

    const response = await DELETE(createDeleteRequest(), {
      params: makeParams("item-1"),
    });

    expect(response.status).toBe(200);
    expect(prismaMock.cartItem.delete).toHaveBeenCalled();
  });
});
