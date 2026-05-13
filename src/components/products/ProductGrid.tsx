import { Package } from "lucide-react";

import { ProductCard } from "@/components/products/ProductCard";

import type { IProductCard } from "@/types/product";

interface IProductGridProps {
  readonly products: IProductCard[];
}

export function ProductGrid({ products }: IProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <Package className="size-12 text-muted-foreground/50" />
        <div>
          <p className="text-lg font-medium">No products found</p>
          <p className="text-sm text-muted-foreground">
            Try a different category or check back later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <div
          key={product.id}
          className={`animate-slide-up stagger-${Math.min(index + 1, 8)}`}
        >
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
