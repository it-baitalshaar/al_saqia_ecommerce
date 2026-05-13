import Image from "next/image";
import Link from "next/link";
import { Eye, Flame, Package, Sparkles } from "lucide-react";

import { formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import type { IProductCard } from "@/types/product";

interface IProductCardProps {
  readonly product: IProductCard;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const LOW_STOCK_THRESHOLD = 5;

export function ProductCard({ product }: IProductCardProps) {
  const isOnSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const isNew =
    Date.now() - new Date(product.createdAt).getTime() < SEVEN_DAYS_MS;
  const isLowStock =
    product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD;
  const discountPercent = isOnSale
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100,
      )
    : 0;

  return (
    <Link href={`/products/${product.slug}`} className="group">
      <Card className="overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.alt || product.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <Package className="size-12 text-muted-foreground/50" />
            </div>
          )}

          {/* Badges — top left */}
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {isOnSale && (
              <span className="flex items-center gap-1 rounded-md bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                <Flame className="size-2.5" />
                -{discountPercent}%
              </span>
            )}
            {isNew && !isOnSale && (
              <span className="flex items-center gap-1 rounded-md bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                <Sparkles className="size-2.5" />
                NEW
              </span>
            )}
          </div>

          {/* Hover overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/20">
            <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-xs font-medium text-foreground opacity-0 transition-all duration-300 group-hover:opacity-100 dark:bg-black/80 dark:text-white">
              <Eye className="size-3.5" />
              Quick View
            </div>
          </div>
        </div>

        <CardContent className="grid gap-1.5">
          <Badge variant="secondary" className="w-fit text-xs">
            {product.category.name}
          </Badge>
          <h3 className="line-clamp-2 text-sm font-medium leading-snug">
            {product.name}
          </h3>

          {/* Pricing */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-primary">
              {formatCurrency(product.price)}
            </span>
            {isOnSale && (
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(product.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* Stock urgency */}
          {isLowStock && (
            <p className="text-[11px] font-medium text-orange-600 dark:text-orange-400">
              Only {product.stock} left!
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
