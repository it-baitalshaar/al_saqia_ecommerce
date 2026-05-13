/**
 * Stripe webhook handler.
 * Handles checkout.session.completed event:
 * - Updates order PENDING → CONFIRMED
 * - Saves Stripe payment intent ID
 * - Clears user's cart
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { sendOrderConfirmation } from "@/lib/whatsapp";

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: Request) {
  if (!WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 },
    );
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 },
    );
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, WEBHOOK_SECRET);
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;

    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId in metadata" }, { status: 400 });
    }

    // Idempotent: skip if already confirmed
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        userId: true,
        guestPhone: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status !== "PENDING") {
      return NextResponse.json({ received: true });
    }

    // Update order status and save Stripe IDs
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "CONFIRMED",
        stripeSessionId: session.id,
        stripePaymentId: session.payment_intent as string | null,
      },
    });

    const phoneNumber = (session.customer_details?.phone ?? order.guestPhone)?.trim() ?? "";

    if (phoneNumber) {
      await sendOrderConfirmation({
        phoneNumber,
        orderNumber: order.orderNumber,
        total: order.total,
        orderId: order.id,
      });
    }

    // Clear auth user's cart (guests have no DB cart)
    if (order.userId) {
      const cart = await prisma.cart.findUnique({
        where: { userId: order.userId },
        select: { id: true },
      });

      if (cart) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      }
    }
  }

  return NextResponse.json({ received: true });
}
