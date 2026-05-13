import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { TrustBadges } from "@/components/home/TrustBadges";

import type { IProductCard } from "@/types/product";

export default async function HomePage() {
  const [newArrivals, featuredRaw, categories] = await Promise.all([
    // New Arrivals — automatic, latest by date
    prisma.product.findMany({
      where: { isActive: true },
      include: {
        category: { select: { name: true, slug: true } },
        images: {
          orderBy: { position: "asc" },
          take: 1,
          select: { url: true, alt: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    // Featured — admin-controlled via isFeatured flag
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: {
        category: { select: { name: true, slug: true } },
        images: {
          orderBy: { position: "asc" },
          take: 1,
          select: { url: true, alt: true },
        },
      },
      take: 8,
    }),
    prisma.category.findMany({
      select: {
        name: true,
        slug: true,
        image: true,
        _count: { select: { products: { where: { isActive: true } } } },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  const mapProducts = (items: typeof newArrivals): IProductCard[] =>
    items.map((p) => ({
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

  const products = mapProducts(newArrivals);
  const featured = mapProducts(featuredRaw);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <HeroBanner />

      {/* Trust Badges */}
      <Container className="py-8">
        <TrustBadges />
      </Container>

      {/* Category Showcase */}
      <Container className="py-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            Shop by Category
          </h2>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/products" />}
          >
            View all
            <ArrowRight className="size-4" />
          </Button>
        </div>
        <CategoryShowcase categories={categories} />
      </Container>

      {/* New Arrivals Carousel */}
      <Container className="py-8">
        <ProductCarousel title="New Arrivals" products={products} />
      </Container>

      {/* Featured Products Grid */}
      <div className="bg-muted/30 py-12">
        <Container>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">
              Featured Products
            </h2>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link href="/products" />}
            >
              View all
              <ArrowRight className="size-4" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {featured.slice(0, 4).map((product, index) => (
              <div
                key={product.id}
                className={`animate-slide-up stagger-${index + 1}`}
              >
                <Link href={`/products/${product.slug}`} className="group">
                  <div className="overflow-hidden rounded-xl border bg-card transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
                    <div className="relative aspect-square bg-muted overflow-hidden">
                      {product.image && (
                        <img
                          src={product.image.url}
                          alt={product.image.alt || product.name}
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-muted-foreground">
                        {product.category.name}
                      </p>
                      <p className="mt-1 text-sm font-medium line-clamp-1">
                        {product.name}
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Newsletter CTA */}
      <Container className="py-16">
        <div className="rounded-2xl bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Stay Updated
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
            Get notified about new products, exclusive offers, and special
            discounts delivered to your inbox.
          </p>
          <div className="mx-auto mt-6 flex max-w-md gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="h-10 flex-1 rounded-lg border border-input bg-background px-4 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <Button>Subscribe</Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
