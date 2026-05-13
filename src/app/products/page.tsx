import Link from "next/link";
import { Suspense } from "react";

import { prisma } from "@/lib/prisma";
import { ITEMS_PER_PAGE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/Container";
import { SearchBar } from "@/components/layout/SearchBar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProductGrid } from "@/components/products/ProductGrid";
import { SortDropdown } from "@/components/products/SortDropdown";

import type { Metadata } from "next";
import type { IProductCard } from "@/types/product";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse our product catalog",
};

interface IProductsPageProps {
  searchParams: Promise<{
    category?: string;
    page?: string;
    search?: string;
    sort?: string;
  }>;
}

export default async function ProductsPage({
  searchParams,
}: IProductsPageProps) {
  const params = await searchParams;
  const category = params.category;
  const search = params.search;
  const sort = params.sort ?? "newest";
  const page = Math.max(1, Number(params.page) || 1);

  const where = {
    isActive: true,
    ...(category && { category: { slug: category } }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { description: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  // Sort mapping
  const orderBy = (() => {
    switch (sort) {
      case "price-asc": return { price: "asc" as const };
      case "price-desc": return { price: "desc" as const };
      case "name-asc": return { name: "asc" as const };
      default: return { createdAt: "desc" as const };
    }
  })();

  const [rawProducts, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
      },
      orderBy,
      skip: (page - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      select: { name: true, slug: true, _count: { select: { products: { where: { isActive: true } } } } },
      orderBy: { name: "asc" },
    }),
  ]);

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

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <Container className="py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar — desktop */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-28">
            <h3 className="mb-3 font-semibold">Categories</h3>
            <div className="flex flex-col gap-1">
              <Link
                href="/products"
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted",
                  !category && "bg-primary/10 font-medium text-primary",
                )}
              >
                All Products
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/products?category=${cat.slug}`}
                  className={cn(
                    "flex items-center justify-between rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-muted",
                    category === cat.slug &&
                      "bg-primary/10 font-medium text-primary",
                  )}
                >
                  {cat.name}
                  <span className="text-xs text-muted-foreground">
                    {cat._count.products}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Header bar */}
          <div className="mb-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  {category
                    ? categories.find((c) => c.slug === category)?.name ??
                      "Products"
                    : search
                      ? `Results for "${search}"`
                      : "All Products"}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {total} {total === 1 ? "product" : "products"}
                </p>
              </div>
              <Suspense>
                <SortDropdown />
              </Suspense>
            </div>

            {/* Mobile: search + category pills */}
            <div className="lg:hidden">
              <SearchBar defaultValue={search} className="mb-3" />
              <div className="flex gap-2 overflow-x-auto pb-1">
                <Link href="/products">
                  <Badge variant={!category ? "default" : "outline"}>All</Badge>
                </Link>
                {categories.map((cat) => (
                  <Link key={cat.slug} href={`/products?category=${cat.slug}`}>
                    <Badge
                      variant={category === cat.slug ? "default" : "outline"}
                    >
                      {cat.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>

            {/* Active filters */}
            {(category || search) && (
              <div className="flex items-center gap-2 text-sm">
                {category && (
                  <Badge variant="secondary">
                    {categories.find((c) => c.slug === category)?.name}
                  </Badge>
                )}
                {search && <Badge variant="secondary">"{search}"</Badge>}
                <Link
                  href="/products"
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Clear all
                </Link>
              </div>
            )}
          </div>

          <Separator className="mb-6" />

          {/* Product grid */}
          <ProductGrid products={products} />

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-8 flex items-center justify-center gap-2"
            >
              {page > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={
                    <Link
                      href={`/products?${new URLSearchParams({
                        ...(category && { category }),
                        ...(search && { search }),
                        ...(sort !== "newest" && { sort }),
                        page: String(page - 1),
                      })}`}
                    />
                  }
                >
                  Previous
                </Button>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="sm"
                  nativeButton={false}
                  render={
                    <Link
                      href={`/products?${new URLSearchParams({
                        ...(category && { category }),
                        ...(search && { search }),
                        ...(sort !== "newest" && { sort }),
                        page: String(p),
                      })}`}
                    />
                  }
                >
                  {p}
                </Button>
              ))}
              {page < totalPages && (
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={
                    <Link
                      href={`/products?${new URLSearchParams({
                        ...(category && { category }),
                        ...(search && { search }),
                        ...(sort !== "newest" && { sort }),
                        page: String(page + 1),
                      })}`}
                    />
                  }
                >
                  Next
                </Button>
              )}
            </nav>
          )}
        </div>
      </div>
    </Container>
  );
}
