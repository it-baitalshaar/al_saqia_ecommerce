import { prisma } from "@/lib/prisma";
import { ProductCarousel } from "@/components/home/ProductCarousel";

import type { IProductCard } from "@/types/product";

interface IRelatedProductsProps {
  readonly categoryId: string;
  readonly excludeProductId: string;
}

export async function RelatedProducts({
  categoryId,
  excludeProductId,
}: IRelatedProductsProps) {
  const rawProducts = await prisma.product.findMany({
    where: {
      categoryId,
      isActive: true,
      id: { not: excludeProductId },
    },
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
    },
    take: 6,
    orderBy: { createdAt: "desc" },
  });

  if (rawProducts.length === 0) return null;

  const products: IProductCard[] = rawProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    stock: p.stock,
    createdAt: p.createdAt,
    category: p.category,
    image: p.images[0] ?? null,
  }));

  return <ProductCarousel title="You May Also Like" products={products} />;
}
