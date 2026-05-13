/**
 * Admin products API routes.
 * GET: all products (including inactive) for admin view.
 * POST: create product with variants + images in a transaction.
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { createProductSchema } from "@/validators/product";

export async function GET() {
  const products = await prisma.product.findMany({
    include: {
      category: { select: { name: true } },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      _count: { select: { variants: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const body: unknown = await request.json();
  const parsed = createProductSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { variants, images, ...productData } = parsed.data;
  const slug = slugify(productData.name);

  // Check slug uniqueness
  const existing = await prisma.product.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: "A product with this name already exists" },
      { status: 409 },
    );
  }

  const product = await prisma.$transaction(async (tx) => {
    const newProduct = await tx.product.create({
      data: {
        ...productData,
        slug,
        variants: { create: variants },
        images: { create: images },
      },
      include: {
        category: { select: { name: true } },
        variants: true,
        images: true,
      },
    });

    return newProduct;
  });

  return NextResponse.json({ product }, { status: 201 });
}
