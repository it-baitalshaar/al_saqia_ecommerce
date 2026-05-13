/**
 * Address CRUD API routes.
 * PUT: update address (ownership validated).
 * DELETE: delete address (ownership validated).
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addressWithDefaultSchema } from "@/validators/address";

async function getOwnedAddress(addressId: string, userId: string) {
  const address = await prisma.address.findUnique({
    where: { id: addressId },
    select: { id: true, userId: true },
  });

  if (!address || address.userId !== userId) return null;
  return address;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const owned = await getOwnedAddress(id, session.user.id);
  if (!owned) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  const body: unknown = await request.json();
  const parsed = addressWithDefaultSchema.partial().safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  // If setting as default, unset all other defaults
  if (parsed.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id, isDefault: true },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ address });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const owned = await getOwnedAddress(id, session.user.id);
  if (!owned) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  await prisma.address.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
