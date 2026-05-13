import { describe, it, expect, vi, beforeEach } from "vitest";
import { getServerSession } from "next-auth";

import { prismaMock } from "@/test/mocks/prisma";

import { POST } from "./route";

const mockStripeCheckoutCreate = vi.fn().mockResolvedValue({
  id: "cs_test_123",
  url: "https://checkout.stripe.com/pay/cs_test_123",
});

vi.mock("next-auth", () => ({
  default: vi.fn(),
  getServerSession: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    checkout: {
      sessions: {
        create: (...args: unknown[]) => mockStripeCheckoutCreate(...args),
      },
    },
  },
}));

vi.mock("@/lib/settings", () => ({
  getStoreSetting: vi.fn().mockImplementation((key: string) => {
    const settings: Record<string, string> = {
      taxEnabled: "false",
      taxRate: "0",
      orderPrefix: "ORD",
    };
    return Promise.resolve(settings[key] ?? null);
  }),
}));

const MOCK_SESSION = {
  user: { id: "user-1", email: "test@test.com", name: "Test", role: "USER" },
};

const VALID_CUID = "clx123abc456def789ghi";

function createRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/checkout", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires email for guest checkout", async () => {
    vi.mocked(getServerSession).mockResolvedValue(null);

    const response = await POST(
      createRequest({ shippingMethodId: VALID_CUID }),
    );
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("Email");
  });

  it("returns 400 for invalid input", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);

    const response = await POST(createRequest({ shippingMethodId: "bad" }));
    expect(response.status).toBe(400);
  });

  it("returns 404 for non-existent shipping method", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.shippingMethod.findUnique.mockResolvedValue(null);

    const response = await POST(
      createRequest({ shippingMethodId: VALID_CUID }),
    );
    expect(response.status).toBe(404);
  });

  it("returns 400 when cart is empty", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.shippingMethod.findUnique.mockResolvedValue({
      id: VALID_CUID,
      type: "PICKUP",
      price: 0,
      isActive: true,
      name: "Pickup",
    });
    prismaMock.cart.findUnique.mockResolvedValue(null);

    const response = await POST(
      createRequest({ shippingMethodId: VALID_CUID }),
    );
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("empty");
  });

  it("returns 400 when delivery has no address", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.shippingMethod.findUnique.mockResolvedValue({
      id: VALID_CUID,
      type: "DELIVERY",
      price: 500,
      isActive: true,
      name: "Standard",
      freeAbove: null,
    });

    const response = await POST(
      createRequest({ shippingMethodId: VALID_CUID }),
    );
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("Address");
  });

  it("creates order and returns Stripe URL for pickup", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.shippingMethod.findUnique.mockResolvedValue({
      id: VALID_CUID,
      type: "PICKUP",
      price: 0,
      isActive: true,
      name: "Store Pickup",
      freeAbove: null,
    });
    prismaMock.cart.findUnique.mockResolvedValue({
      id: "cart-1",
      items: [
        {
          product: { id: "p1", name: "Test Product", price: 2500, isActive: true },
          variant: null,
          quantity: 2,
        },
      ],
    });
    prismaMock.order.create.mockResolvedValue({ id: "order-1" });
    prismaMock.order.update.mockResolvedValue({});

    const response = await POST(
      createRequest({ shippingMethodId: VALID_CUID }),
    );

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.url).toContain("checkout.stripe.com");
    expect(mockStripeCheckoutCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        phone_number_collection: { enabled: true },
      }),
    );
  });

  it("creates order with address for delivery", async () => {
    vi.mocked(getServerSession).mockResolvedValue(MOCK_SESSION);
    prismaMock.shippingMethod.findUnique.mockResolvedValue({
      id: VALID_CUID,
      type: "DELIVERY",
      price: 500,
      isActive: true,
      name: "Standard",
      freeAbove: 5000,
    });
    prismaMock.cart.findUnique.mockResolvedValue({
      id: "cart-1",
      items: [
        {
          product: { id: "p1", name: "Product", price: 3000, isActive: true },
          variant: null,
          quantity: 1,
        },
      ],
    });
    prismaMock.address.create.mockResolvedValue({ id: "addr-1" });
    prismaMock.order.create.mockResolvedValue({ id: "order-1" });
    prismaMock.order.update.mockResolvedValue({});

    const response = await POST(
      createRequest({
        shippingMethodId: VALID_CUID,
        address: {
          fullName: "John Doe",
          line1: "123 Main St",
          city: "Springfield",
          state: "IL",
          postalCode: "62701",
          country: "US",
        },
      }),
    );

    expect(response.status).toBe(201);
    expect(prismaMock.address.create).toHaveBeenCalled();
  });
});
