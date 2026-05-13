/**
 * Admin orders API route.
 * GET: all orders with optional status and shipping type filters.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const shippingType = searchParams.get("shippingType");

  const where: Record<string, unknown> = {};
  if (status && status !== "ALL") where.status = status;
  if (shippingType && shippingType !== "ALL") where.shippingType = shippingType;

  const orders = await prisma.order.findMany({
    where,
    include: {
      user: { select: { name: true, email: true } },
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}
