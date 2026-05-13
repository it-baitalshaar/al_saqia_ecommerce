/**
 * Cart API routes.
 * GET: fetch authenticated user's cart with items.
 * POST: add item to cart (upsert — same product+variant increments quantity).
 */

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addToCartSchema } from "@/validators/cart";

import type { ICartItem } from "@/types/cart";

function mapCartItems(
  items: Array<{
    id: string;
    productId: string;
    variantId: string | null;
    quantity: number;
    product: {
      name: string;
      slug: string;
      price: number;
      images: Array<{ url: string }>;
    };
    variant: { name: string; value: string; price: number } | null;
  }>,
): ICartItem[] {
  return items.map((item) => ({
    id: item.id,
    productId: item.productId,
    variantId: item.variantId,
    quantity: item.quantity,
    product: {
      name: item.product.name,
      slug: item.product.slug,
      price: item.product.price,
      image: item.product.images[0]?.url ?? null,
    },
    variant: item.variant
      ? { name: item.variant.name, value: item.variant.value, price: item.variant.price }
      : null,
  }));
}

function computeCart(items: ICartItem[]) {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => {
    const unitPrice = i.variant?.price ?? i.product.price;
    return sum + unitPrice * i.quantity;
  }, 0);
  return { items, itemCount, subtotal };
}

const CART_INCLUDE = {
  items: {
    include: {
      product: {
        select: {
          name: true,
          slug: true,
          price: true,
          images: { orderBy: { position: "asc" as const }, take: 1, select: { url: true } },
        },
      },
      variant: { select: { name: true, value: true, price: true } },
    },
  },
} as const;

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    include: CART_INCLUDE,
  });

  if (!cart) {
    return NextResponse.json({ items: [], itemCount: 0, subtotal: 0 });
  }

  return NextResponse.json(computeCart(mapCartItems(cart.items)));
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: unknown = await request.json();
  const parsed = addToCartSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { productId, variantId, quantity } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: productId, isActive: true },
    select: { id: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (variantId) {
    const variant = await prisma.product.findUnique({
      where: { id: productId },
      select: {
        variants: { where: { id: variantId }, select: { id: true } },
      },
    });
    if (!variant?.variants.length) {
      return NextResponse.json(
        { error: "Variant not found for this product" },
        { status: 400 },
      );
    }
  }

  // Find or create cart
  const cart = await prisma.cart.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id },
    update: {},
    select: { id: true },
  });

  // Upsert cart item — increment quantity if same product+variant exists
  const existingItem = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId, variantId: variantId ?? null },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, variantId, quantity },
    });
  }

  // Return updated cart
  const updatedCart = await prisma.cart.findUnique({
    where: { id: cart.id },
    include: CART_INCLUDE,
  });

  return NextResponse.json(
    computeCart(mapCartItems(updatedCart?.items ?? [])),
    { status: 201 },
  );
}
