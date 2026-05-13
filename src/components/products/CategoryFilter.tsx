import Link from "next/link";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import type { ICategory } from "@/types/product";

interface ICategoryFilterProps {
  readonly categories: Pick<ICategory, "name" | "slug">[];
  readonly activeCategory?: string;
}

export function CategoryFilter({
  categories,
  activeCategory,
}: ICategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={activeCategory ? "outline" : "default"}
        size="sm"
        nativeButton={false}
        render={<Link href="/products" />}
      >
        All
      </Button>
      {categories.map((cat) => (
        <Button
          key={cat.slug}
          variant={activeCategory === cat.slug ? "default" : "outline"}
          size="sm"
          nativeButton={false}
          render={<Link href={`/products?category=${cat.slug}`} />}
        >
          {cat.name}
        </Button>
      ))}
    </div>
  );
}
