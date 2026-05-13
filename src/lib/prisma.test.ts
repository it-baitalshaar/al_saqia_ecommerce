import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@prisma/adapter-pg", () => ({
  PrismaPg: class PrismaPg {},
}));

const mockProductFindMany = vi.fn();
const mockPrismaClient = {
  product: {
    findMany: mockProductFindMany,
  },
  category: {
    findMany: vi.fn(),
  },
  $connect: vi.fn(),
  $disconnect: vi.fn(),
  $transaction: vi.fn(),
};

class MockPrismaClient {
  product = mockPrismaClient.product;
  category = mockPrismaClient.category;
  $connect = mockPrismaClient.$connect;
  $disconnect = mockPrismaClient.$disconnect;
  $transaction = mockPrismaClient.$transaction;
}

vi.mock("@/generated/prisma/client", () => ({
  PrismaClient: MockPrismaClient,
}));

describe("prisma client fallback", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete (globalThis as any).prisma;
    process.env.NODE_ENV = "development";
  });

  afterEach(() => {
    delete process.env.DATABASE_URL;
  });

  it("falls back to offline stub when connection is refused", async () => {
    process.env.DATABASE_URL = "postgresql://localhost/test";
    mockProductFindMany.mockRejectedValueOnce({ code: "ECONNREFUSED" });

    const { prisma } = await import("@/lib/prisma");

    await expect(prisma.product.findMany()).resolves.toEqual([]);
    expect(mockProductFindMany).toHaveBeenCalled();
  });

  it("re-throws non-connection errors", async () => {
    process.env.DATABASE_URL = "postgresql://localhost/test";
    mockProductFindMany.mockRejectedValueOnce(new Error("fatal"));

    const { prisma } = await import("@/lib/prisma");

    await expect(prisma.product.findMany()).rejects.toThrow("fatal");
  });
});
