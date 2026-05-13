import { ProductCard } from "@/components/products/ProductCard";

import type { IProductCard } from "@/types/product";

interface IProductCarouselProps {
  readonly title: string;
  readonly products: IProductCard[];
}

export function ProductCarousel({ title, products }: IProductCarouselProps) {
  if (products.length === 0) return null;

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold tracking-tight">{title}</h2>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory">
        {products.map((product, index) => (
          <div
            key={product.id}
            className={`w-[260px] shrink-0 snap-start animate-slide-up stagger-${Math.min(index + 1, 8)}`}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}
