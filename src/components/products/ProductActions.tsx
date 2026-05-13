"use client";

import { useState, useMemo } from "react";

import { VariantSelector } from "@/components/products/VariantSelector";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

import type { IAddToCartProduct } from "@/types/cart";
import type { IVariant } from "@/types/product";

interface IProductActionsProps {
  readonly product: IAddToCartProduct;
  readonly variants: IVariant[];
  readonly basePrice: number;
}

export function ProductActions({
  product,
  variants,
  basePrice,
}: IProductActionsProps) {
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, IVariant>
  >({});

  const variantGroupCount = useMemo(() => {
    const groups = new Set(variants.map((v) => v.name));
    return groups.size;
  }, [variants]);

  const hasVariants = variants.length > 0;
  const allGroupsSelected =
    Object.keys(selectedVariants).length === variantGroupCount;

  // Pick the price-determining variant (highest price among selected)
  const selectedVariant = useMemo(() => {
    const selected = Object.values(selectedVariants);
    if (selected.length === 0) return null;
    return selected.reduce((best, v) =>
      v.price > best.price ? v : best,
    );
  }, [selectedVariants]);

  return (
    <div className="flex flex-col gap-4">
      {hasVariants && (
        <VariantSelector
          variants={variants}
          basePrice={basePrice}
          onSelectionChange={setSelectedVariants}
        />
      )}

      <AddToCartButton
        product={product}
        selectedVariant={selectedVariant}
        hasVariants={hasVariants}
        allGroupsSelected={allGroupsSelected}
      />
    </div>
  );
}
