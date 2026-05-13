import { beforeEach, describe, expect, it, vi } from "vitest";

import { prismaMock } from "@/test/mocks/prisma";

vi.stubEnv("WHATSAPP_VERIFY_TOKEN", "verify-token");

const sendWhatsAppTextMessage = vi.fn();

vi.mock("@/lib/whatsapp", () => ({
  normalizeWhatsAppPhoneNumber: (phoneNumber: string) =>
    phoneNumber.replace(/\D/g, ""),
  sendWhatsAppTextMessage: (...args: unknown[]) =>
    sendWhatsAppTextMessage(...args),
}));

const { GET, POST } = await import("./route");

function createPostRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/webhooks/whatsapp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("GET /api/webhooks/whatsapp", () => {
  it("verifies Meta webhook challenges", async () => {
    const response = await GET(
      new Request(
        "http://localhost:3000/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=verify-token&hub.challenge=12345",
      ),
    );

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe("12345");
  });
});

describe("POST /api/webhooks/whatsapp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stores inbound messages and replies with order tracking", async () => {
    prismaMock.whatsappContact.upsert.mockResolvedValue({ id: "contact-1" });
    prismaMock.whatsappMessage.create.mockResolvedValue({ id: "message-1" });
    prismaMock.order.findMany.mockResolvedValue([
      {
        id: "order-1",
        orderNumber: "ORD-1234",
        status: "CONFIRMED",
        total: 12500,
        guestPhone: "+971-50-123-4567",
      },
    ]);

    const response = await POST(
      createPostRequest({
        object: "whatsapp_business_account",
        entry: [
          {
            changes: [
              {
                value: {
                  contacts: [{ profile: { name: "Mina" } }],
                  messages: [
                    {
                      from: "971501234567",
                      type: "text",
                      text: { body: "track" },
                    },
                  ],
                },
              },
            ],
          },
        ],
      }),
    );

    expect(response.status).toBe(200);
    expect(prismaMock.whatsappContact.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { phoneNumber: "971501234567" },
        create: expect.objectContaining({ name: "Mina" }),
      }),
    );
    expect(prismaMock.whatsappMessage.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          direction: "inbound",
          orderId: "order-1",
        }),
      }),
    );
    expect(sendWhatsAppTextMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "971501234567",
        orderId: "order-1",
      }),
    );
  });

  it("returns 200 when there are no messages", async () => {
    const response = await POST(
      createPostRequest({
        object: "whatsapp_business_account",
        entry: [],
      }),
    );

    expect(response.status).toBe(200);
    expect(sendWhatsAppTextMessage).not.toHaveBeenCalled();
  });
});