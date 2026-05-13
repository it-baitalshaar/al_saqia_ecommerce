import { describe, it, expect, vi, beforeEach } from "vitest";

import { prismaMock } from "@/test/mocks/prisma";

// Set env vars before any imports
vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test_secret");
vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake");

const mockConstructEvent = vi.fn();

vi.mock("@/lib/stripe", () => ({
  stripe: {
    webhooks: {
      constructEvent: (...args: unknown[]) => mockConstructEvent(...args),
    },
  },
}));

const sendOrderConfirmation = vi.fn();

vi.mock("@/lib/whatsapp", () => ({
  sendOrderConfirmation: (...args: unknown[]) =>
    sendOrderConfirmation(...args),
}));

// Import after mocks
const { POST } = await import("./route");

function createRequest(body: string, signature?: string): Request {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (signature) {
    headers["stripe-signature"] = signature;
  }
  return new Request("http://localhost:3000/api/webhooks/stripe", {
    method: "POST",
    headers,
    body,
  });
}

describe("POST /api/webhooks/stripe", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 400 when signature is missing", async () => {
    const response = await POST(createRequest("{}"));
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("signature");
  });

  it("returns 400 when signature is invalid", async () => {
    mockConstructEvent.mockImplementation(() => {
      throw new Error("Invalid signature");
    });

    const response = await POST(createRequest("{}", "bad-sig"));
    expect(response.status).toBe(400);
  });

  it("updates order to CONFIRMED on checkout.session.completed", async () => {
    mockConstructEvent.mockReturnValue({
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_123",
          metadata: { orderId: "order-1" },
          payment_intent: "pi_test_123",
          customer_details: { phone: "+971501234567" },
        },
      },
    });

    prismaMock.order.findUnique.mockResolvedValue({
      id: "order-1",
      orderNumber: "ORD-1234",
      status: "PENDING",
      total: 12500,
      userId: "user-1",
      guestPhone: "+971501234567",
    });
    prismaMock.order.update.mockResolvedValue({});
    prismaMock.cart.findUnique.mockResolvedValue({ id: "cart-1" });
    prismaMock.cartItem.deleteMany.mockResolvedValue({});

    const response = await POST(createRequest("{}", "valid-sig"));

    expect(response.status).toBe(200);
    expect(prismaMock.order.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: "CONFIRMED" }),
      }),
    );
    expect(sendOrderConfirmation).toHaveBeenCalledWith(
      expect.objectContaining({
        phoneNumber: "+971501234567",
        orderNumber: "ORD-1234",
        total: 12500,
      }),
    );
    expect(prismaMock.cartItem.deleteMany).toHaveBeenCalled();
  });

  it("skips update if order already CONFIRMED (idempotent)", async () => {
    mockConstructEvent.mockReturnValue({
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_123",
          metadata: { orderId: "order-1" },
        },
      },
    });

    prismaMock.order.findUnique.mockResolvedValue({
      id: "order-1",
      status: "CONFIRMED",
      userId: "user-1",
    });

    const response = await POST(createRequest("{}", "valid-sig"));

    expect(response.status).toBe(200);
    expect(prismaMock.order.update).not.toHaveBeenCalled();
  });

  it("returns 200 for unhandled event types", async () => {
    mockConstructEvent.mockReturnValue({
      type: "payment_intent.created",
      data: { object: {} },
    });

    const response = await POST(createRequest("{}", "valid-sig"));
    expect(response.status).toBe(200);
  });
});
