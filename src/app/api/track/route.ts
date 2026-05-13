/**
 * Order tracking API.
 * GET: lookup order by orderNumber + email (guest) or by userId (auth).
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber");
  const email = searchParams.get("email");

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Order number and email are required" },
      { status: 400 },
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      shippingMethod: {
        select: { name: true, type: true, pickupAddress: true },
      },
      address: true,
      user: { select: { email: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Verify email matches (guest email or auth user email)
  const orderEmail =
    order.guestEmail ?? order.user?.email ?? null;

  if (!orderEmail || orderEmail.toLowerCase() !== email.toLowerCase()) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      shippingType: order.shippingType,
      subtotal: order.subtotal,
      shippingCost: order.shippingCost,
      tax: order.tax,
      total: order.total,
      trackingNumber: order.trackingNumber,
      createdAt: order.createdAt,
      items: order.items,
      shippingMethod: order.shippingMethod,
      address: order.address,
    },
  });
}
