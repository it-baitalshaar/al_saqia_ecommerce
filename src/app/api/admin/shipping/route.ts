/**
 * Admin shipping methods API.
 * GET: all methods (including inactive).
 * POST: create new method.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createShippingMethodSchema } from "@/validators/shipping";

export async function GET() {
  const methods = await prisma.shippingMethod.findMany({
    orderBy: { position: "asc" },
  });
  return NextResponse.json({ shippingMethods: methods });
}

export async function POST(request: Request) {
  const body: unknown = await request.json();
  const parsed = createShippingMethodSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const method = await prisma.shippingMethod.create({ data: parsed.data });
  return NextResponse.json({ shippingMethod: method }, { status: 201 });
}
