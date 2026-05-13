import { describe, expect, it } from "vitest";

import { createOfflinePrismaStub } from "@/lib/prisma-offline-stub";

describe("createOfflinePrismaStub", () => {
  it("returns empty reads for list and single fetches", async () => {
    const prisma = createOfflinePrismaStub();
    await expect(prisma.product.findMany()).resolves.toEqual([]);
    await expect(prisma.category.findUnique({ where: { id: "x" } })).resolves.toBeNull();
    await expect(prisma.order.count()).resolves.toBe(0);
  });

  it("returns aggregate shape compatible with dashboard stats", async () => {
    const prisma = createOfflinePrismaStub();
    const revenue = await prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { not: "CANCELLED" } },
    });
    expect(revenue._sum.total ?? 0).toBe(0);
  });

  it("runs interactive $transaction with nested reads", async () => {
    const prisma = createOfflinePrismaStub();
    const result = await prisma.$transaction(async (tx) => {
      const rows = await tx.product.findMany();
      return rows.length;
    });
    expect(result).toBe(0);
  });

  it("throws on writes", async () => {
    const prisma = createOfflinePrismaStub();
    await expect(prisma.user.create({ data: {} as never })).rejects.toThrow(
      "DATABASE_URL is not set",
    );
  });
});
