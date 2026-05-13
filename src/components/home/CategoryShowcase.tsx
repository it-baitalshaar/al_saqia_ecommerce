import Image from "next/image";
import Link from "next/link";
import { Layers } from "lucide-react";

interface ICategoryShowcaseProps {
  readonly categories: Array<{
    name: string;
    slug: string;
    image: string | null;
    _count: { products: number };
  }>;
}

export function CategoryShowcase({ categories }: ICategoryShowcaseProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
      {categories.map((cat, index) => (
        <Link
          key={cat.slug}
          href={`/products?category=${cat.slug}`}
          className={`animate-slide-up stagger-${Math.min(index + 1, 5)} group relative overflow-hidden rounded-xl ${
            index === 0 ? "col-span-2 row-span-2 lg:col-span-1 lg:row-span-2" : ""
          }`}
        >
          <div className={`relative ${index === 0 ? "aspect-square lg:aspect-auto lg:h-full" : "aspect-[4/3]"} bg-muted`}>
            {cat.image ? (
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 50vw, 20vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                <Layers className="size-10 text-primary/30" />
              </div>
            )}
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
              <h3 className="text-sm font-semibold text-white sm:text-base">
                {cat.name}
              </h3>
              <p className="text-xs text-white/70">
                {cat._count.products} products
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
