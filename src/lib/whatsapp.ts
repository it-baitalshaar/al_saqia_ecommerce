import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/site-config";

const WHATSAPP_GRAPH_API_VERSION = "v19.0";

function getWhatsAppConfig() {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (!accessToken || !phoneNumberId) {
    throw new Error(
      "WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID must be set.",
    );
  }

  return { accessToken, phoneNumberId };
}

export function normalizeWhatsAppPhoneNumber(phoneNumber: string): string {
  return phoneNumber.replace(/\D/g, "");
}

async function saveOutboundMessage(options: {
  message: string;
  orderId?: string;
}) {
  const { phoneNumberId } = getWhatsAppConfig();

  await prisma.whatsappMessage.create({
    data: {
      fromNumber: phoneNumberId,
      message: options.message,
      direction: "outbound",
      status: "sent",
      orderId: options.orderId ?? null,
    },
  });
}

export async function sendWhatsAppTextMessage(options: {
  to: string;
  message: string;
  orderId?: string;
}) {
  const { accessToken, phoneNumberId } = getWhatsAppConfig();
  const to = normalizeWhatsAppPhoneNumber(options.to);

  const response = await fetch(
    `https://graph.facebook.com/${WHATSAPP_GRAPH_API_VERSION}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: options.message },
      }),
    },
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `WhatsApp send failed (${response.status}): ${errorBody}`,
    );
  }

  await saveOutboundMessage({
    message: options.message,
    orderId: options.orderId,
  });

  return response.json();
}

export async function sendOrderConfirmation(options: {
  phoneNumber: string;
  orderNumber: string;
  total: number;
  orderId: string;
}) {
  const message = [
    `✅ *Order confirmed*`,
    "",
    `Order: *${options.orderNumber}*`,
    `Total: *$${(options.total / 100).toFixed(2)}*`,
    "",
    `Thanks for shopping with ${siteConfig.name}.`,
  ].join("\n");

  return sendWhatsAppTextMessage({
    to: options.phoneNumber,
    message,
    orderId: options.orderId,
  });
}

export async function sendShippingUpdate(options: {
  phoneNumber: string;
  orderNumber: string;
  trackingNumber: string;
  orderId: string;
}) {
  const message = [
    `📦 *Your order is on the way*`,
    "",
    `Order: *${options.orderNumber}*`,
    `Tracking: *${options.trackingNumber}*`,
    "",
    "Reply TRACK anytime for the latest status.",
  ].join("\n");

  return sendWhatsAppTextMessage({
    to: options.phoneNumber,
    message,
    orderId: options.orderId,
  });
}