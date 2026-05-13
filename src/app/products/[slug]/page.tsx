import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Container } from "@/components/layout/Container";
import { Badge } from "@/components/ui/badge";
import { ProductImages } from "@/components/products/ProductImages";
import { ProductActions } from "@/components/products/ProductActions";
import { RelatedProducts } from "@/components/products/RelatedProducts";

import type { Metadata } from "next";

interface IProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

const getProduct = cache(async (slug: string) => {
  return prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: { select: { name: true, slug: true } },
      variants: { orderBy: [{ name: "asc" }, { value: "asc" }] },
      images: { orderBy: { position: "asc" } },
    },
  });
});

export async function generateMetadata({
  params,
}: IProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: IProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  return (
    <Container className="py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3 text-muted-foreground/50" />
        <Link href="/products" className="transition-colors hover:text-foreground">
          Products
        </Link>
        <ChevronRight className="size-3" />
        <Link
          href={`/products?category=${product.category.slug}`}
          className="hover:text-foreground"
        >
          {product.category.name}
        </Link>
        <ChevronRight className="size-3" />
        <span className="text-foreground">{product.name}</span>
      </nav>

      {/* Product layout */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Left: Images */}
        <ProductImages images={product.images} productName={product.name} />

        {/* Right: Details */}
        <div className="flex flex-col gap-4">
          <Badge variant="secondary" className="w-fit">
            {product.category.name}
          </Badge>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {product.name}
          </h1>

          <p className="text-2xl font-semibold">
            {formatCurrency(product.price)}
          </p>

          <p className="text-muted-foreground">{product.description}</p>

          <ProductActions
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.images[0]?.url ?? null,
            }}
            variants={product.variants}
            basePrice={product.price}
          />
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-12">
        <RelatedProducts
          categoryId={product.categoryId}
          excludeProductId={product.id}
        />
      </div>
    </Container>
  );
}
