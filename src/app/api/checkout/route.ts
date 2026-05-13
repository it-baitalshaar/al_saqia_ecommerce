/**
 * Checkout API route (supports auth + guest — ADR-018).
 * POST: validates cart, calculates totals, creates order with snapshots,
 * creates Stripe Checkout Session, returns redirect URL.
 */

import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { getStoreSetting } from "@/lib/settings";
import { checkoutSchema } from "@/validators/checkout";
import { siteConfig } from "@/lib/site-config";

function generateOrderNumber(prefix: string): string {
  const random = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${random}`;
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const isGuest = !session;

  const body: unknown = await request.json();
  const parsed = checkoutSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { shippingMethodId, address, guestEmail, guestPhone, cartItems } =
    parsed.data;

  if (isGuest && !guestEmail) {
    return NextResponse.json(
      { error: "Email is required for guest checkout" },
      { status: 400 },
    );
  }

  const shippingMethod = await prisma.shippingMethod.findUnique({
    where: { id: shippingMethodId, isActive: true },
  });

  if (!shippingMethod) {
    return NextResponse.json(
      { error: "Shipping method not found or inactive" },
      { status: 404 },
    );
  }

  if (shippingMethod.type === "DELIVERY" && !address) {
    return NextResponse.json(
      { error: "Address is required for delivery orders" },
      { status: 400 },
    );
  }

  // Get cart items — DB (auth) or request body (guest)
  type TCartItem = {
    product: { id: string; name: string; price: number; isActive: boolean };
    variant: { id: string; name: string; value: string; price: number } | null;
    quantity: number;
  };

  let items: TCartItem[];

  if (isGuest) {
    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    items = [];
    for (const ci of cartItems) {
      const product = await prisma.product.findUnique({
        where: { id: ci.productId, isActive: true },
        select: { id: true, name: true, price: true, isActive: true },
      });
      if (!product) continue;
      let variant = null;
      if (ci.variantId) {
        variant = await prisma.productVariant.findUnique({
          where: { id: ci.variantId },
          select: { id: true, name: true, value: true, price: true },
        });
      }
      items.push({ product, variant, quantity: ci.quantity });
    }
  } else {
    const cart = await prisma.cart.findUnique({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, price: true, isActive: true } },
            variant: { select: { id: true, name: true, value: true, price: true } },
          },
        },
      },
    });
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    items = cart.items;
  }

  if (items.length === 0) {
    return NextResponse.json({ error: "No valid items in cart" }, { status: 400 });
  }

  let subtotal = 0;
  for (const item of items) {
    if (!item.product.isActive) {
      return NextResponse.json(
        { error: `"${item.product.name}" is no longer available` },
        { status: 400 },
      );
    }
    subtotal += (item.variant?.price ?? item.product.price) * item.quantity;
  }

  let shippingCost = shippingMethod.price;
  if (shippingMethod.type === "PICKUP") {
    shippingCost = 0;
  } else if (shippingMethod.freeAbove !== null && subtotal >= shippingMethod.freeAbove) {
    shippingCost = 0;
  }

  let tax = 0;
  const taxEnabled = (await getStoreSetting("taxEnabled")) === "true";
  if (taxEnabled) {
    const taxRate = parseFloat((await getStoreSetting("taxRate")) ?? "0");
    tax = Math.round(subtotal * (taxRate / 100));
  }

  const total = subtotal + shippingCost + tax;
  const orderPrefix = (await getStoreSetting("orderPrefix")) ?? "ORD";
  const orderNumber = generateOrderNumber(orderPrefix);

  const order = await prisma.$transaction(async (tx) => {
    let addressId: string | null = null;
    if (shippingMethod.type === "DELIVERY" && address && session) {
      const newAddress = await tx.address.create({
        data: { userId: session.user.id, ...address },
      });
      addressId = newAddress.id;
    }

    return tx.order.create({
      data: {
        orderNumber,
        userId: session?.user.id ?? null,
        addressId,
        shippingMethodId: shippingMethod.id,
        shippingType: shippingMethod.type,
        status: "PENDING",
        subtotal,
        shippingCost,
        tax,
        total,
        guestEmail: isGuest ? guestEmail : null,
        guestPhone: isGuest ? (guestPhone ?? null) : null,
        shippingSnapshot: {
          name: shippingMethod.name,
          type: shippingMethod.type,
          ...(address && { address }),
        },
        items: {
          create: items.map((item) => ({
            productId: item.product.id,
            variantId: item.variant?.id ?? null,
            quantity: item.quantity,
            price: item.variant?.price ?? item.product.price,
            productName: item.product.name,
            variantName: item.variant?.name ?? null,
            variantValue: item.variant?.value ?? null,
          })),
        },
      },
    });
  });

  const lineItems = items.map((item) => ({
    price_data: {
      currency: siteConfig.currency.toLowerCase(),
      product_data: {
        name: item.variant
          ? `${item.product.name} — ${item.variant.name}: ${item.variant.value}`
          : item.product.name,
      },
      unit_amount: item.variant?.price ?? item.product.price,
    },
    quantity: item.quantity,
  }));

  if (shippingCost > 0) {
    lineItems.push({
      price_data: {
        currency: siteConfig.currency.toLowerCase(),
        product_data: { name: `Shipping — ${shippingMethod.name}` },
        unit_amount: shippingCost,
      },
      quantity: 1,
    });
  }

  if (tax > 0) {
    lineItems.push({
      price_data: {
        currency: siteConfig.currency.toLowerCase(),
        product_data: { name: "Tax" },
        unit_amount: tax,
      },
      quantity: 1,
    });
  }

  const origin = new URL(request.url).origin;

  const stripeSession = await stripe.checkout.sessions.create({
    mode: "payment",
    phone_number_collection: { enabled: true },
    line_items: lineItems,
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    metadata: { orderId: order.id },
    ...(guestEmail && { customer_email: guestEmail }),
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: stripeSession.id },
  });

  return NextResponse.json({ url: stripeSession.url }, { status: 201 });
}
