/**
 * Shipping methods API route.
 * GET: returns active shipping methods (public, no auth required).
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  const methods = await prisma.shippingMethod.findMany({
    where: { isActive: true },
    orderBy: { position: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      type: true,
      price: true,
      freeAbove: true,
      estimatedDays: true,
      pickupAddress: true,
      pickupInstructions: true,
    },
  });

  return NextResponse.json({ shippingMethods: methods });
}
