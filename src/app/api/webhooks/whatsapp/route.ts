import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  normalizeWhatsAppPhoneNumber,
  sendWhatsAppTextMessage,
} from "@/lib/whatsapp";
import { siteConfig } from "@/lib/site-config";

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

function parseIncomingMessages(body: unknown) {
  if (!body || typeof body !== "object") {
    return [];
  }

  const entries = Array.isArray((body as { entry?: unknown }).entry)
    ? ((body as { entry: Array<Record<string, unknown>> }).entry ?? [])
    : [];

  return entries.flatMap((entry) => {
    const changes = Array.isArray(entry.changes) ? entry.changes : [];

    return changes.flatMap((change) => {
      const value =
        change && typeof change === "object"
          ? (change as { value?: Record<string, unknown> }).value
          : undefined;
      const messages = Array.isArray(value?.messages) ? value.messages : [];
      const contacts = Array.isArray(value?.contacts) ? value.contacts : [];
      const contactName =
        contacts[0] && typeof contacts[0] === "object"
          ? ((contacts[0] as { profile?: { name?: string } }).profile?.name ??
            null)
          : null;

      return messages.map((message) => ({
        contactName,
        from:
          typeof (message as { from?: unknown }).from === "string"
            ? (message as { from: string }).from
            : "",
        text:
          typeof (message as { text?: { body?: unknown } }).text?.body ===
          "string"
            ? (message as { text: { body: string } }).text.body
            : "",
        type:
          typeof (message as { type?: unknown }).type === "string"
            ? (message as { type: string }).type
            : "text",
      }));
    });
  });
}

async function findMatchingOrder(normalizedPhoneNumber: string) {
  const recentOrders = await prisma.order.findMany({
    where: { guestPhone: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      guestPhone: true,
    },
  });

  return (
    recentOrders.find(
      (order) =>
        normalizeWhatsAppPhoneNumber(order.guestPhone ?? "") ===
        normalizedPhoneNumber,
    ) ?? null
  );
}

async function handleIncomingMessage(options: {
  phoneNumber: string;
  text: string;
  order: { id: string; orderNumber: string; status: string; total: number } | null;
}) {
  const normalizedText = options.text.toLowerCase().trim();

  if (normalizedText.includes("track")) {
    if (options.order) {
      await sendWhatsAppTextMessage({
        to: options.phoneNumber,
        message: [
          `📦 *${options.order.orderNumber}*`,
          `Status: *${options.order.status}*`,
          `Total: *$${(options.order.total / 100).toFixed(2)}*`,
        ].join("\n"),
        orderId: options.order.id,
      });
      return;
    }

    await sendWhatsAppTextMessage({
      to: options.phoneNumber,
      message:
        "We couldn’t find an order linked to this number. Please contact support.",
    });
    return;
  }

  if (
    normalizedText.includes("hello") ||
    normalizedText.includes("hi") ||
    normalizedText === "hey"
  ) {
    await sendWhatsAppTextMessage({
      to: options.phoneNumber,
      message: [
        `👋 Hi! Welcome to ${siteConfig.name}.`,
        "",
        "Reply with:",
        "TRACK — Track your order",
        "SUPPORT — Talk to our team",
        "HOURS — Business hours",
      ].join("\n"),
    });
    return;
  }

  if (normalizedText === "support") {
    await sendWhatsAppTextMessage({
      to: options.phoneNumber,
      message: `🛠️ Our support team will be with you shortly. Email ${siteConfig.contact.email} if needed.`,
    });
    return;
  }

  if (normalizedText === "hours") {
    await sendWhatsAppTextMessage({
      to: options.phoneNumber,
      message:
        "🕐 We’re open Mon–Fri: 9am–6pm, Sat: 10am–4pm, Sun: Closed.",
    });
    return;
  }

  await sendWhatsAppTextMessage({
    to: options.phoneNumber,
    message: `Thanks for reaching out to ${siteConfig.name}. A team member will reply shortly.`,
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === VERIFY_TOKEN && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  if (!VERIFY_TOKEN) {
    return NextResponse.json(
      { error: "WhatsApp verify token not configured" },
      { status: 500 },
    );
  }

  const body: unknown = await request.json();
  if (
    !body ||
    typeof body !== "object" ||
    (body as { object?: unknown }).object !== "whatsapp_business_account"
  ) {
    return NextResponse.json(
      { error: "Not a WhatsApp webhook" },
      { status: 404 },
    );
  }

  const messages = parseIncomingMessages(body);

  if (messages.length === 0) {
    return NextResponse.json({ received: true, processed: 0 });
  }

  for (const incomingMessage of messages) {
    if (!incomingMessage.from) {
      continue;
    }

    const normalizedPhoneNumber = normalizeWhatsAppPhoneNumber(
      incomingMessage.from,
    );
    const contact = await prisma.whatsappContact.upsert({
      where: { phoneNumber: normalizedPhoneNumber },
      update: incomingMessage.contactName
        ? { name: incomingMessage.contactName }
        : {},
      create: {
        phoneNumber: normalizedPhoneNumber,
        ...(incomingMessage.contactName ? { name: incomingMessage.contactName } : {}),
      },
    });

    const order = await findMatchingOrder(normalizedPhoneNumber);

    await prisma.whatsappMessage.create({
      data: {
        contactId: contact.id,
        orderId: order?.id ?? null,
        fromNumber: normalizedPhoneNumber,
        message: incomingMessage.text,
        type: incomingMessage.type,
        direction: "inbound",
        status: "received",
      },
    });

    await handleIncomingMessage({
      phoneNumber: normalizedPhoneNumber,
      text: incomingMessage.text,
      order,
    });
  }

  return NextResponse.json({ received: true, processed: messages.length });
}