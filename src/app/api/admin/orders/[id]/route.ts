/**
 * Admin single order API routes.
 * GET: full order detail.
 * PATCH: update status (validated against transitions), add tracking, add notes.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { ORDER_STATUS_TRANSITIONS } from "@/lib/constants";

import type { TOrderStatus, TShippingType } from "@/lib/constants";

interface IRouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: IRouteParams) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { name: true, email: true } },
      address: true,
      shippingMethod: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(request: Request, { params }: IRouteParams) {
  const { id } = await params;
  const body = await request.json();

  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true, status: true, shippingType: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const updateData: Record<string, unknown> = {};

  // Status transition
  if (body.status) {
    const validTransitions =
      ORDER_STATUS_TRANSITIONS[order.shippingType as TShippingType]?.[
        order.status as TOrderStatus
      ] ?? [];

    if (!validTransitions.includes(body.status)) {
      return NextResponse.json(
        { error: `Cannot transition from ${order.status} to ${body.status}` },
        { status: 400 },
      );
    }

    if (body.status === "SHIPPED" && !body.trackingNumber) {
      return NextResponse.json(
        { error: "Tracking number required when marking as shipped" },
        { status: 400 },
      );
    }

    updateData.status = body.status;
  }

  if (body.trackingNumber) updateData.trackingNumber = body.trackingNumber;
  if (body.adminNotes !== undefined) updateData.adminNotes = body.adminNotes;

  const updated = await prisma.order.update({
    where: { id },
    data: updateData,
  });

  return NextResponse.json({ order: updated });
}
