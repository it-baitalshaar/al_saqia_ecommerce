/**
 * Admin single product API routes.
 * GET: full product detail with all relations.
 * PUT: update product, replace variants + images in transaction.
 * DELETE: delete product (cascade deletes variants + images).
 */

import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { updateProductSchema } from "@/validators/product";

interface IRouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: IRouteParams) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      variants: { orderBy: [{ name: "asc" }, { value: "asc" }] },
      images: { orderBy: { position: "asc" } },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PUT(request: Request, { params }: IRouteParams) {
  const { id } = await params;
  const body: unknown = await request.json();
  const parsed = updateProductSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const { variants, images, ...productData } = parsed.data;

  // Generate slug if name changed
  const updateData: Record<string, unknown> = { ...productData };
  if (productData.name) {
    updateData.slug = slugify(productData.name);
  }

  const product = await prisma.$transaction(async (tx) => {
    // Replace variants if provided
    if (variants) {
      await tx.productVariant.deleteMany({ where: { productId: id } });
      if (variants.length > 0) {
        await tx.productVariant.createMany({
          data: variants.map((v) => ({ ...v, productId: id })),
        });
      }
    }

    // Replace images if provided
    if (images) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((img) => ({ ...img, productId: id })),
        });
      }
    }

    return tx.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        variants: true,
        images: { orderBy: { position: "asc" } },
      },
    });
  });

  return NextResponse.json({ product });
}

export async function DELETE(_request: Request, { params }: IRouteParams) {
  const { id } = await params;

  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  await prisma.product.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
