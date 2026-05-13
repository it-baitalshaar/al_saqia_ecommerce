/**
 * Admin single shipping method API.
 * GET: method detail. PUT: update. DELETE: delete (only if no orders reference it).
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { updateShippingMethodSchema } from "@/validators/shipping";

interface IRouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: IRouteParams) {
  const { id } = await params;
  const method = await prisma.shippingMethod.findUnique({ where: { id } });

  if (!method) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ shippingMethod: method });
}

export async function PUT(request: Request, { params }: IRouteParams) {
  const { id } = await params;
  const body: unknown = await request.json();
  const parsed = updateShippingMethodSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const method = await prisma.shippingMethod.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ shippingMethod: method });
}

export async function DELETE(_request: Request, { params }: IRouteParams) {
  const { id } = await params;

  // Check if any orders reference this method
  const orderCount = await prisma.order.count({
    where: { shippingMethodId: id },
  });

  if (orderCount > 0) {
    return NextResponse.json(
      { error: "Cannot delete: shipping method has associated orders. Deactivate it instead." },
      { status: 400 },
    );
  }

  await prisma.shippingMethod.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
