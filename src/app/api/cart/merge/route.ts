/**
 * Cart merge API route.
 * POST: batch merge guest cart items into authenticated user's DB cart.
 * Uses upsert pattern — existing items get higher quantity.
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mergeCartSchema } from "@/validators/cart";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = mergeCartSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { items } = parsed.data;

  if (items.length === 0) {
    return NextResponse.json({ merged: 0 });
  }

  // Find or create cart
  const cart = await prisma.cart.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id },
    update: {},
    select: { id: true },
  });

  let merged = 0;

  for (const item of items) {
    // Verify product exists and is active
    const product = await prisma.product.findUnique({
      where: { id: item.productId, isActive: true },
      select: { id: true },
    });

    if (!product) continue;

    // Find existing cart item with same product+variant
    const existing = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: item.productId,
        variantId: item.variantId ?? null,
      },
    });

    if (existing) {
      // Higher quantity wins
      const newQuantity = Math.max(existing.quantity, item.quantity);
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQuantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        },
      });
    }

    merged++;
  }

  return NextResponse.json({ merged });
}
