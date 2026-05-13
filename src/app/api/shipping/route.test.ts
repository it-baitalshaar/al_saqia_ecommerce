import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "@/test/mocks/prisma";

import { GET } from "./route";

describe("GET /api/shipping", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns active shipping methods", async () => {
    prismaMock.shippingMethod.findMany.mockResolvedValue([
      { id: "sm-1", name: "Standard", type: "DELIVERY", price: 500 },
      { id: "sm-2", name: "Pickup", type: "PICKUP", price: 0 },
    ]);

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.shippingMethods).toHaveLength(2);
  });

  it("returns empty array when no active methods", async () => {
    prismaMock.shippingMethod.findMany.mockResolvedValue([]);

    const response = await GET();
    const data = await response.json();

    expect(data.shippingMethods).toEqual([]);
  });

  it("queries only active methods ordered by position", async () => {
    prismaMock.shippingMethod.findMany.mockResolvedValue([]);

    await GET();

    expect(prismaMock.shippingMethod.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isActive: true },
        orderBy: { position: "asc" },
      }),
    );
  });
});
